package com.systemforge.api.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;

public final class ApiDtos {
    private ApiDtos() {}

    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(min = 8, max = 100) String password
    ) {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record UserResponse(UUID id, String name, String email) {}

    public record CategoryResponse(UUID id, String name, String slug, String description) {}

    public record LessonResponse(
        UUID id,
        String title,
        String slug,
        String description,
        String categorySlug,
        String difficulty,
        int estimatedMinutes,
        String content
    ) {}

    public record UpsertProgressRequest(
        @NotBlank @Pattern(regexp = "NOT_STARTED|IN_PROGRESS|COMPLETED") String status,
        @Min(0) @Max(100) int completionPercentage
    ) {}

    public record ProgressResponse(
        String lessonSlug,
        String status,
        int completionPercentage,
        Instant lastAccessedAt,
        Instant completedAt
    ) {}

    public record BookmarkResponse(String lessonSlug, Instant createdAt) {}

    public record QuestionResponse(
        UUID id,
        String title,
        String slug,
        String category,
        String difficulty,
        String content,
        String explanation
    ) {}

    public record QuestionAttemptRequest(@NotBlank @Size(max = 10000) String answer) {}

    public record QuestionAttemptResponse(UUID id, UUID questionId, String answer, Instant completedAt) {}

    public record ArchitectureProjectRequest(
        @NotBlank @Size(max = 160) String name,
        @Size(max = 2000) String description,
        @NotBlank @Size(max = 200000) String diagramJson
    ) {}

    public record ArchitectureProjectResponse(
        UUID id,
        String name,
        String description,
        String diagramJson,
        Instant updatedAt
    ) {}

    public record CodeExecutionRequest(
        @NotBlank @Pattern(regexp = "^[A-Za-z_][A-Za-z0-9_]{0,63}$") String className,
        @NotBlank @Size(max = 50000) String code
    ) {}

    public record CodeExecutionResponse(
        String status,
        String stdout,
        String stderr,
        long executionMs,
        String isolationMode
    ) {}

    public record ErrorResponse(int status, String error, String message, Instant timestamp) {}
}
