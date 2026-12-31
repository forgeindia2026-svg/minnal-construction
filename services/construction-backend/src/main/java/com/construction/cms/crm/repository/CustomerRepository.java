package com.construction.cms.crm.repository;

import com.construction.cms.crm.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {
    Page<Customer> findByCompanyId(UUID companyId, Pageable pageable);
    Optional<Customer> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);
}
