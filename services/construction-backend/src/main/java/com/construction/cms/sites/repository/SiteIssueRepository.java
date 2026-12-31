package com.construction.cms.sites.repository;

import com.construction.cms.sites.entity.SiteIssue;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SiteIssueRepository extends JpaRepository<SiteIssue, UUID> {
    Page<SiteIssue> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<SiteIssue> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);
}
