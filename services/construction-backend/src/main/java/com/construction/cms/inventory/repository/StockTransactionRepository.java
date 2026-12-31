package com.construction.cms.inventory.repository;

import com.construction.cms.inventory.entity.StockTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface StockTransactionRepository extends JpaRepository<StockTransaction, UUID> {
    List<StockTransaction> findTop50ByCompanyIdOrderByCreatedAtDesc(UUID companyId);
}
