package com.construction.cms.sites.repository;

import com.construction.cms.sites.entity.SiteReportPhoto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SiteReportPhotoRepository extends JpaRepository<SiteReportPhoto, UUID> {
    List<SiteReportPhoto> findByCompanyIdAndSiteReportIdOrderByCreatedAtDesc(UUID companyId, UUID siteReportId);
    Optional<SiteReportPhoto> findByIdAndCompanyId(UUID id, UUID companyId);
}
