package com.construction.cms.projects.repository;

import com.construction.cms.projects.entity.ProjectStage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectStageRepository extends JpaRepository<ProjectStage, UUID> {
    List<ProjectStage> findByCompanyIdAndProjectIdOrderByStageOrderAsc(UUID companyId, UUID projectId);
    Optional<ProjectStage> findByIdAndCompanyIdAndProjectId(UUID id, UUID companyId, UUID projectId);
}
