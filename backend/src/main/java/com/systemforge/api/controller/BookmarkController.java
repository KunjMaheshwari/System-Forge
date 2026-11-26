package com.systemforge.api.controller;

import com.systemforge.api.dto.ApiDtos.BookmarkResponse;
import com.systemforge.api.entity.Bookmark;
import com.systemforge.api.repository.BookmarkRepository;
import jakarta.transaction.Transactional;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/bookmarks")
public class BookmarkController {
    private final BookmarkRepository repository;

    public BookmarkController(BookmarkRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<BookmarkResponse> list(Authentication auth) {
        UUID userId = requireUser(auth);
        return repository.findByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(b -> new BookmarkResponse(b.getLessonSlug(), b.getCreatedAt()))
            .toList();
    }

    @PostMapping("/{lessonSlug}")
    @ResponseStatus(HttpStatus.CREATED)
    public BookmarkResponse add(@PathVariable String lessonSlug, Authentication auth) {
        UUID userId = requireUser(auth);
        Bookmark b = repository.findByUserIdAndLessonSlug(userId, lessonSlug)
            .orElseGet(() -> {
                Bookmark created = new Bookmark();
                created.setUserId(userId);
                created.setLessonSlug(lessonSlug);
                return repository.save(created);
            });
        return new BookmarkResponse(b.getLessonSlug(), b.getCreatedAt());
    }

    @DeleteMapping("/{lessonSlug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void remove(@PathVariable String lessonSlug, Authentication auth) {
        UUID userId = requireUser(auth);
        repository.deleteByUserIdAndLessonSlug(userId, lessonSlug);
    }

    private UUID requireUser(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof UUID id)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return id;
    }
}
