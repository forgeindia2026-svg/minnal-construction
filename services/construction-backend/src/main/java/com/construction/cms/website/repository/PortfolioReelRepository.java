package com.construction.cms.website.repository;

import com.construction.cms.website.entity.PortfolioReel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PortfolioReelRepository extends JpaRepository<PortfolioReel, UUID> {
    List<PortfolioReel> findByPublishedTrueOrderByCreatedAtDesc();
    List<PortfolioReel> findByCompanyIdOrderByCreatedAtDesc(UUID companyId);
    Optional<PortfolioReel> findByIdAndCompanyId(UUID id, UUID companyId);
}
