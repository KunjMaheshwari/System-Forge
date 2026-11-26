package com.systemforge.api.repository;

import com.systemforge.api.entity.QuestionEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionRepository extends JpaRepository<QuestionEntity, UUID> {
    Optional<QuestionEntity> findBySlug(String slug);
    Page<QuestionEntity> findByCategoryIgnoreCase(String category, Pageable pageable);
}
