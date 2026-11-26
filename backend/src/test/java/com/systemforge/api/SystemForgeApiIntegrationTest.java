package com.systemforge.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SystemForgeApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void authProgressBookmarksAndCrossUserIsolation() throws Exception {
        // 1. Unauthorized access rejected
        mockMvc.perform(get("/api/v1/progress")).andExpect(status().isUnauthorized());

        // 2. Invalid registration rejected (short password)
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"A\",\"email\":\"bad-email\",\"password\":\"123\"}"))
            .andExpect(status().isBadRequest());

        // 3. Register User A
        MvcResult regA = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Alice\",\"email\":\"alice@example.com\",\"password\":\"StrongPass123!\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        Cookie cookieA = regA.getResponse().getCookie("systemforge_session");

        // 4. Duplicate registration returns 409 Conflict
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Alice2\",\"email\":\"alice@example.com\",\"password\":\"StrongPass123!\"}"))
            .andExpect(status().isConflict());

        // 5. Invalid login returns 401
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"alice@example.com\",\"password\":\"WrongPassword!\"}"))
            .andExpect(status().isUnauthorized());

        // 6. Missing lesson returns 404
        mockMvc.perform(get("/api/v1/lessons/does-not-exist")).andExpect(status().isNotFound());

        // 7. Seeded lesson returns 200
        mockMvc.perform(get("/api/v1/lessons/consistent-hashing"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.slug").value("consistent-hashing"));

        // 8. Invalid progress update returns 400
        mockMvc.perform(put("/api/v1/progress/consistent-hashing")
                .cookie(cookieA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"INVALID\",\"completionPercentage\":150}"))
            .andExpect(status().isBadRequest());

        // 9. Valid progress & idempotent bookmark for User A
        mockMvc.perform(put("/api/v1/progress/consistent-hashing")
                .cookie(cookieA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"COMPLETED\",\"completionPercentage\":100}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(post("/api/v1/bookmarks/consistent-hashing").cookie(cookieA))
            .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/bookmarks/consistent-hashing").cookie(cookieA))
            .andExpect(status().isCreated());

        // 10. Create Architecture Project as User A
        MvcResult archRes = mockMvc.perform(post("/api/v1/architectures")
                .cookie(cookieA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"My Shortener\",\"description\":\"Test\",\"diagramJson\":\"{\\\"nodes\\\":[]}\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        String archId = objectMapper.readTree(archRes.getResponse().getContentAsString()).get("id").asText();

        // 11. Register User B -> verify strict cross-user isolation
        MvcResult regB = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Bob\",\"email\":\"bob@example.com\",\"password\":\"StrongPass123!\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        Cookie cookieB = regB.getResponse().getCookie("systemforge_session");

        mockMvc.perform(get("/api/v1/architectures/" + archId).cookie(cookieB))
            .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/v1/progress").cookie(cookieB))
            .andExpect(status().isOk())
            .andExpect(content().json("[]"));
    }
}
