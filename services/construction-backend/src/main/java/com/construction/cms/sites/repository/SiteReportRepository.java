package com.construction.cms.sites.repository;

import com.construction.cms.sites.entity.SiteReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SiteReportRepository extends JpaRepository<SiteReport, UUID> {
    Page<SiteReport> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<SiteReport> findByIdAndCompanyId(UUID id, UUID companyId);
}
