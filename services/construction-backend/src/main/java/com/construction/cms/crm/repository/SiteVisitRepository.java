package com.construction.cms.crm.repository;

import com.construction.cms.crm.entity.SiteVisit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SiteVisitRepository extends JpaRepository<SiteVisit, UUID> {
    List<SiteVisit> findByCompanyIdAndEnquiryIdOrderByScheduledAtDesc(UUID companyId, UUID enquiryId);
}
