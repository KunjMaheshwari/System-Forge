package com.systemforge.api.repository;

import com.systemforge.api.entity.ArchitectureProject;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArchitectureProjectRepository extends JpaRepository<ArchitectureProject, UUID> {
    List<ArchitectureProject> findByUserIdOrderByUpdatedAtDesc(UUID userId);
    Optional<ArchitectureProject> findByIdAndUserId(UUID id, UUID userId);
}
