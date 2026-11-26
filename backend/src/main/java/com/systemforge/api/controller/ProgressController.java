package com.systemforge.api.controller;

import com.systemforge.api.dto.ApiDtos.*;
import com.systemforge.api.entity.UserProgress;
import com.systemforge.api.repository.UserProgressRepository;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/progress")
public class ProgressController {
    private final UserProgressRepository repository;

    public ProgressController(UserProgressRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<ProgressResponse> list(Authentication auth) {
        UUID userId = requireUser(auth);
        return repository.findByUserId(userId).stream().map(this::toDto).toList();
    }

    @GetMapping("/{lessonSlug}")
    public ProgressResponse getOne(@PathVariable String lessonSlug, Authentication auth) {
        UUID userId = requireUser(auth);
        UserProgress p = repository.findByUserIdAndLessonSlug(userId, lessonSlug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Progress not found"));
        return toDto(p);
    }

    @PutMapping("/{lessonSlug}")
    public ProgressResponse upsert(
        @PathVariable String lessonSlug,
        @Valid @RequestBody UpsertProgressRequest req,
        Authentication auth
    ) {
        UUID userId = requireUser(auth);
        UserProgress p = repository.findByUserIdAndLessonSlug(userId, lessonSlug)
            .orElseGet(() -> {
                UserProgress created = new UserProgress();
                created.setUserId(userId);
                created.setLessonSlug(lessonSlug);
                return created;
            });
        p.setStatus(req.status());
        p.setCompletionPercentage(req.completionPercentage());
        p.setLastAccessedAt(Instant.now());
        if ("COMPLETED".equals(req.status())) {
            if (p.getCompletedAt() == null) p.setCompletedAt(Instant.now());
        } else {
            p.setCompletedAt(null);
        }
        return toDto(repository.save(p));
    }

    private UUID requireUser(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof UUID id)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return id;
    }

    private ProgressResponse toDto(UserProgress p) {
        return new ProgressResponse(
            p.getLessonSlug(), p.getStatus(), p.getCompletionPercentage(),
            p.getLastAccessedAt(), p.getCompletedAt()
        );
    }
}
