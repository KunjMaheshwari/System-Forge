package com.systemforge.api.repository;

import com.systemforge.api.entity.Bookmark;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookmarkRepository extends JpaRepository<Bookmark, UUID> {
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<Bookmark> findByUserIdAndLessonSlug(UUID userId, String lessonSlug);
    void deleteByUserIdAndLessonSlug(UUID userId, String lessonSlug);
}
