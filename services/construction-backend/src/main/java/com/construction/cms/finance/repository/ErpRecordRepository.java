package com.construction.cms.finance.repository;

import com.construction.cms.finance.entity.ErpRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ErpRecordRepository extends JpaRepository<ErpRecord, UUID> {
    List<ErpRecord> findByCompanyIdAndRecordTypeOrderByCreatedAtDesc(UUID companyId, String recordType);
    List<ErpRecord> findByRecordTypeOrderByCreatedAtAsc(String recordType);
    List<ErpRecord> findByCompanyIdOrderByCreatedAtDesc(UUID companyId);
    Optional<ErpRecord> findByIdAndCompanyId(UUID id, UUID companyId);
}
