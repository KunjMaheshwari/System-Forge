package com.systemforge.api.controller;

import com.systemforge.api.dto.ApiDtos.*;
import com.systemforge.api.entity.LessonEntity;
import com.systemforge.api.repository.CategoryRepository;
import com.systemforge.api.repository.LessonRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/lessons")
public class LessonController {
    private final LessonRepository lessonRepository;
    private final CategoryRepository categoryRepository;

    public LessonController(LessonRepository lessonRepository, CategoryRepository categoryRepository) {
        this.lessonRepository = lessonRepository;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public Page<LessonResponse> list(
        @RequestParam(required = false) String category,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PageRequest.of(page, Math.min(size, 100));
        Page<LessonEntity> result = (category != null && !category.isBlank())
            ? lessonRepository.findByCategorySlugAndPublishedTrue(category, pageable)
            : lessonRepository.findByPublishedTrue(pageable);
        return result.map(this::toDto);
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories() {
        return categoryRepository.findAll().stream()
            .map(c -> new CategoryResponse(c.getId(), c.getName(), c.getSlug(), c.getDescription()))
            .toList();
    }

    @GetMapping("/search")
    public Page<LessonResponse> search(
        @RequestParam String q,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PageRequest.of(page, Math.min(size, 100));
        return lessonRepository
            .findByPublishedTrueAndTitleContainingIgnoreCaseOrPublishedTrueAndDescriptionContainingIgnoreCase(q, q, pageable)
            .map(this::toDto);
    }

    @GetMapping("/{slug}")
    public LessonResponse bySlug(@PathVariable String slug) {
        LessonEntity e = lessonRepository.findBySlugAndPublishedTrue(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found: " + slug));
        return toDto(e);
    }

    private LessonResponse toDto(LessonEntity e) {
        return new LessonResponse(
            e.getId(), e.getTitle(), e.getSlug(), e.getDescription(),
            e.getCategorySlug(), e.getDifficulty(), e.getEstimatedMinutes(), e.getContent()
        );
    }
}
