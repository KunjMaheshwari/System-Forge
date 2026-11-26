package com.systemforge.api.controller;

import com.systemforge.api.dto.ApiDtos.*;
import com.systemforge.api.entity.QuestionAttempt;
import com.systemforge.api.entity.QuestionEntity;
import com.systemforge.api.repository.QuestionAttemptRepository;
import com.systemforge.api.repository.QuestionRepository;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/questions")
public class QuestionController {
    private final QuestionRepository questionRepository;
    private final QuestionAttemptRepository attemptRepository;

    public QuestionController(QuestionRepository questionRepository, QuestionAttemptRepository attemptRepository) {
        this.questionRepository = questionRepository;
        this.attemptRepository = attemptRepository;
    }

    @GetMapping
    public Page<QuestionResponse> list(
        @RequestParam(required = false) String category,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PageRequest.of(page, Math.min(size, 100));
        Page<QuestionEntity> res = (category != null && !category.isBlank())
            ? questionRepository.findByCategoryIgnoreCase(category, pageable)
            : questionRepository.findAll(pageable);
        return res.map(this::toDto);
    }

    @GetMapping("/{slug}")
    public QuestionResponse bySlug(@PathVariable String slug) {
        QuestionEntity q = questionRepository.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        return toDto(q);
    }

    @PostMapping("/{id}/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionAttemptResponse submitAttempt(
        @PathVariable UUID id,
        @Valid @RequestBody QuestionAttemptRequest req,
        Authentication auth
    ) {
        if (auth == null || !(auth.getPrincipal() instanceof UUID userId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        if (!questionRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found");
        }
        QuestionAttempt attempt = new QuestionAttempt();
        attempt.setUserId(userId);
        attempt.setQuestionId(id);
        attempt.setAnswer(req.answer());
        QuestionAttempt saved = attemptRepository.save(attempt);
        return new QuestionAttemptResponse(saved.getId(), saved.getQuestionId(), saved.getAnswer(), saved.getCompletedAt());
    }

    private QuestionResponse toDto(QuestionEntity q) {
        return new QuestionResponse(q.getId(), q.getTitle(), q.getSlug(), q.getCategory(), q.getDifficulty(), q.getContent(), q.getExplanation());
    }
}
