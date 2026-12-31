package com.construction.cms.projects.repository;

import com.construction.cms.projects.entity.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository extends JpaRepository<Project, UUID> {
    Page<Project> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<Project> findByIdAndCompanyId(UUID id, UUID companyId);
    Optional<Project> findByPortalToken(String portalToken);
    Optional<Project> findByProjectCodeIgnoreCase(String projectCode);
    long countByCompanyId(UUID companyId);
}
