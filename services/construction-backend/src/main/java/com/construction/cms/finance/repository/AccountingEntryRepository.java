package com.construction.cms.finance.repository;

import com.construction.cms.finance.entity.AccountingEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AccountingEntryRepository extends JpaRepository<AccountingEntry, UUID> {
    List<AccountingEntry> findByCompanyIdAndEntryTypeOrderByEntryDateDescCreatedAtDesc(UUID companyId, String entryType);
    List<AccountingEntry> findByCompanyIdOrderByEntryDateDescCreatedAtDesc(UUID companyId);
    Optional<AccountingEntry> findByIdAndCompanyId(UUID id, UUID companyId);
}
