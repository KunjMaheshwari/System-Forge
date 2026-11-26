package com.systemforge.api.repository;

import com.systemforge.api.entity.LessonEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonRepository extends JpaRepository<LessonEntity, UUID> {
    Optional<LessonEntity> findBySlugAndPublishedTrue(String slug);
    Page<LessonEntity> findByPublishedTrue(Pageable pageable);
    Page<LessonEntity> findByCategorySlugAndPublishedTrue(String categorySlug, Pageable pageable);
    Page<LessonEntity> findByPublishedTrueAndTitleContainingIgnoreCaseOrPublishedTrueAndDescriptionContainingIgnoreCase(
        String titleQuery, String descQuery, Pageable pageable
    );
}
