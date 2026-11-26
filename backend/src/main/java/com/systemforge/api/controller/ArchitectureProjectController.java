package com.systemforge.api.controller;

import com.systemforge.api.dto.ApiDtos.*;
import com.systemforge.api.entity.ArchitectureProject;
import com.systemforge.api.repository.ArchitectureProjectRepository;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/architectures")
public class ArchitectureProjectController {
    private final ArchitectureProjectRepository repository;

    public ArchitectureProjectController(ArchitectureProjectRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<ArchitectureProjectResponse> list(Authentication auth) {
        UUID userId = requireUser(auth);
        return repository.findByUserIdOrderByUpdatedAtDesc(userId).stream().map(this::toDto).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ArchitectureProjectResponse create(
        @Valid @RequestBody ArchitectureProjectRequest req,
        Authentication auth
    ) {
        UUID userId = requireUser(auth);
        ArchitectureProject p = new ArchitectureProject();
        p.setUserId(userId);
        p.setName(req.name().trim());
        p.setDescription(req.description() != null ? req.description().trim() : "");
        p.setDiagramJson(req.diagramJson());
        return toDto(repository.save(p));
    }

    @GetMapping("/{id}")
    public ArchitectureProjectResponse getOne(@PathVariable UUID id, Authentication auth) {
        UUID userId = requireUser(auth);
        ArchitectureProject p = repository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Architecture project not found"));
        return toDto(p);
    }

    @PutMapping("/{id}")
    public ArchitectureProjectResponse update(
        @PathVariable UUID id,
        @Valid @RequestBody ArchitectureProjectRequest req,
        Authentication auth
    ) {
        UUID userId = requireUser(auth);
        ArchitectureProject p = repository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Architecture project not found"));
        p.setName(req.name().trim());
        p.setDescription(req.description() != null ? req.description().trim() : "");
        p.setDiagramJson(req.diagramJson());
        p.setUpdatedAt(Instant.now());
        return toDto(repository.save(p));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id, Authentication auth) {
        UUID userId = requireUser(auth);
        ArchitectureProject p = repository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Architecture project not found"));
        repository.delete(p);
    }

    private UUID requireUser(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof UUID id)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return id;
    }

    private ArchitectureProjectResponse toDto(ArchitectureProject p) {
        return new ArchitectureProjectResponse(p.getId(), p.getName(), p.getDescription(), p.getDiagramJson(), p.getUpdatedAt());
    }
}
