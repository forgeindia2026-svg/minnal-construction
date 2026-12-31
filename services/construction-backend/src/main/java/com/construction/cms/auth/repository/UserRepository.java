package com.construction.cms.auth.repository;

import com.construction.cms.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByCompanyIdAndEmailIgnoreCase(UUID companyId, String email);
}
