package com.systemforge.api.repository;

import com.systemforge.api.entity.QuestionAttempt;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionAttemptRepository extends JpaRepository<QuestionAttempt, UUID> {
    List<QuestionAttempt> findByUserIdOrderByCompletedAtDesc(UUID userId);
}
