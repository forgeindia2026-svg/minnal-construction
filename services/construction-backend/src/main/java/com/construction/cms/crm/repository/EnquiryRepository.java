package com.construction.cms.crm.repository;

import com.construction.cms.crm.entity.Enquiry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface EnquiryRepository extends JpaRepository<Enquiry, UUID> {
    Page<Enquiry> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<Enquiry> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);
}
