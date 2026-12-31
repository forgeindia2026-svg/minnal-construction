package com.construction.cms.sites.repository;

import com.construction.cms.sites.entity.ProjectSite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ProjectSiteRepository extends JpaRepository<ProjectSite, UUID> {
    Page<ProjectSite> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<ProjectSite> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);
}
