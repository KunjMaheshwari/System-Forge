package com.systemforge.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/**
 * Real PostgreSQL 18 integration test profile.
 * Enable by setting POSTGRES_TEST_URL, POSTGRES_TEST_USERNAME, and POSTGRES_TEST_PASSWORD.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("postgres-test")
@EnabledIfEnvironmentVariable(named = "POSTGRES_TEST_URL", matches = "jdbc:postgresql://.+")
class PostgresIntegrationTest {

    @Autowired private MockMvc mockMvc;

    @Test
    void validatesFlywayMigrationsAndFullPersistenceAgainstRealPostgres() throws Exception {
        String email = "pg_" + UUID.randomUUID() + "@systemforge.dev";
        MvcResult reg = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"PG Tester\",\"email\":\"" + email + "\",\"password\":\"StrongPass123!\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        Cookie cookie = reg.getResponse().getCookie("systemforge_session");

        mockMvc.perform(get("/api/v1/lessons/consistent-hashing"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.slug").value("consistent-hashing"));

        mockMvc.perform(put("/api/v1/progress/consistent-hashing")
                .cookie(cookie)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"COMPLETED\",\"completionPercentage\":100}"))
            .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/bookmarks/consistent-hashing").cookie(cookie))
            .andExpect(status().isCreated());
    }
}
