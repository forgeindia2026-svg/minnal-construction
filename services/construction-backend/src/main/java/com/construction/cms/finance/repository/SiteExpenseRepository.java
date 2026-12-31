package com.construction.cms.finance.repository;

import com.construction.cms.finance.entity.SiteExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface SiteExpenseRepository extends JpaRepository<SiteExpense, UUID> {
    List<SiteExpense> findByCompanyIdAndProjectIdOrderByExpenseDateDescCreatedAtDesc(UUID companyId, UUID projectId);
    List<SiteExpense> findByCompanyIdOrderByExpenseDateDescCreatedAtDesc(UUID companyId);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM SiteExpense e WHERE e.companyId = :companyId AND e.projectId = :projectId")
    BigDecimal sumAmountByCompanyAndProject(@Param("companyId") UUID companyId, @Param("projectId") UUID projectId);

    @Query("SELECT e.category, COALESCE(SUM(e.amount), 0) FROM SiteExpense e WHERE e.companyId = :companyId AND e.projectId = :projectId GROUP BY e.category")
    List<Object[]> sumByCategory(@Param("companyId") UUID companyId, @Param("projectId") UUID projectId);
}
