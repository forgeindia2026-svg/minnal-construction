package com.construction.cms.crm.repository;

import com.construction.cms.crm.entity.EnquiryFollowup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EnquiryFollowupRepository extends JpaRepository<EnquiryFollowup, UUID> {
    List<EnquiryFollowup> findByCompanyIdAndEnquiryIdOrderByCreatedAtDesc(UUID companyId, UUID enquiryId);
}
