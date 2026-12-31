package com.construction.cms.quotations.repository;

import com.construction.cms.quotations.entity.Quotation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface QuotationRepository extends JpaRepository<Quotation, UUID> {
    Page<Quotation> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<Quotation> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);

    @Query("SELECT MAX(q.revisionNumber) FROM Quotation q WHERE q.companyId = :companyId AND q.quotationNumber = :quotationNumber")
    Optional<Integer> findMaxRevisionNumber(@Param("companyId") UUID companyId, @Param("quotationNumber") String quotationNumber);
}
