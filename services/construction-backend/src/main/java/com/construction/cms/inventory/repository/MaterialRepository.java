package com.construction.cms.inventory.repository;

import com.construction.cms.inventory.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MaterialRepository extends JpaRepository<Material, UUID> {
    List<Material> findByCompanyIdOrderByNameAsc(UUID companyId);
    Optional<Material> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);
}
