package com.systemforge.api;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.systemforge.api.security.JwtCookieService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityHardeningTest {

    @Autowired private MockMvc mockMvc;

    @Test
    void healthEndpointIsAccessibleAndSetsSecurityHeaders() throws Exception {
        mockMvc.perform(get("/actuator/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"))
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andExpect(header().string("X-Frame-Options", "DENY"));
    }

    @Test
    void rejectsMutatingRequestFromUntrustedOriginOrReferer() throws Exception {
        // 1. Untrusted Origin blocked at CORS layer (403)
        mockMvc.perform(post("/api/v1/auth/login")
                .header("Origin", "https://evil-attacker.example.org")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"x@y.com\",\"password\":\"12345678\"}"))
            .andExpect(status().isForbidden());

        // 2. Untrusted Referer without Origin blocked by OriginValidationFilter (403 JSON)
        mockMvc.perform(post("/api/v1/auth/login")
                .header("Referer", "https://evil-attacker.example.org/phish")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"x@y.com\",\"password\":\"12345678\"}"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.message").value("Untrusted request Referer"));
    }

    @Test
    void enforcesRateLimitOnAuthEndpoints() throws Exception {
        // Test profile default auth limit is 20/min; use a dedicated X-Forwarded-For IP so other tests are unaffected
        String testIp = "198.51.100.42";
        for (int i = 0; i < 20; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                    .header("X-Forwarded-For", testIp)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"nobody@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
        }
        mockMvc.perform(post("/api/v1/auth/login")
                .header("X-Forwarded-For", testIp)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"nobody@example.com\",\"password\":\"wrong\"}"))
            .andExpect(status().isTooManyRequests())
            .andExpect(header().string("Retry-After", "60"));
    }

    @Test
    void jwtCookieServiceRejectsShortSecrets() {
        assertThrows(IllegalStateException.class, () ->
            new JwtCookieService("too-short", 3600, true, ".systemforge.example.com", "Lax")
        );
    }
}
