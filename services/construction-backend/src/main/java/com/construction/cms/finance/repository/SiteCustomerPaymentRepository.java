package com.construction.cms.finance.repository;

import com.construction.cms.finance.entity.SiteCustomerPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface SiteCustomerPaymentRepository extends JpaRepository<SiteCustomerPayment, UUID> {
    List<SiteCustomerPayment> findByCompanyIdAndProjectIdOrderByPaymentDateDescCreatedAtDesc(UUID companyId, UUID projectId);
    List<SiteCustomerPayment> findByCompanyIdOrderByPaymentDateDescCreatedAtDesc(UUID companyId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM SiteCustomerPayment p WHERE p.companyId = :companyId AND p.projectId = :projectId")
    BigDecimal sumAmountByCompanyAndProject(@Param("companyId") UUID companyId, @Param("projectId") UUID projectId);
}
