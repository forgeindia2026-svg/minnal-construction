package com.construction.cms.website.repository;

import com.construction.cms.website.entity.PortfolioProject;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PortfolioProjectRepository extends JpaRepository<PortfolioProject, UUID> {
    List<PortfolioProject> findByCompanyIdAndPublishedTrueOrderByCreatedAtDesc(UUID companyId);
    Optional<PortfolioProject> findByCompanyIdAndSlugAndPublishedTrue(UUID companyId, String slug);
    List<PortfolioProject> findByCompanyIdOrderByCreatedAtDesc(UUID companyId);
}
