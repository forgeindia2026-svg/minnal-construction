package com.construction.cms.users.service;

import com.construction.cms.auth.entity.Role;
import com.construction.cms.auth.entity.User;
import com.construction.cms.auth.repository.RoleRepository;
import com.construction.cms.auth.repository.UserRepository;
import com.construction.cms.common.exception.ApiException;
import com.construction.cms.users.dto.UserDtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserManagementService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final PasswordEncoder passwordEncoder;

    public UserManagementService(
            UserRepository userRepo,
            RoleRepository roleRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<RoleResponse> listRoles(UUID companyId) {
        return roleRepo.findAll().stream()
                .filter(r -> companyId.equals(r.getCompanyId()))
                .map(r -> new RoleResponse(r.getId(), r.getCode(), r.getName(), null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers(UUID companyId) {
        return userRepo.findAll().stream()
                .filter(u -> companyId.equals(u.getCompanyId()))
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public UserResponse createUser(UUID companyId, CreateUserRequest req) {
        if (userRepo.existsByCompanyIdAndEmailIgnoreCase(companyId, req.email().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "A user with this email already exists");
        }

        Set<Role> roles = new HashSet<>();
        for (String code : req.roleCodes()) {
            Role role = roleRepo.findByCompanyIdAndCode(companyId, code)
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid role code: " + code));
            roles.add(role);
        }

        User user = new User();
        user.setCompanyId(companyId);
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPhone(req.phone());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setActive(true);
        user.setRoles(roles);

        return toResponse(userRepo.save(user));
    }

    @Transactional
    public UserResponse upsertEmployeeLogin(UUID companyId, CreateUserRequest req) {
        String cleanEmail = req.email().trim().toLowerCase();
        String rawPhone = req.phone() != null ? req.phone().trim() : "";
        String phoneDigits = rawPhone.replaceAll("\\D", "");
        String last10 = phoneDigits.length() > 10 ? phoneDigits.substring(phoneDigits.length() - 10) : phoneDigits;

        User user = userRepo.findAll().stream()
                .filter(u -> companyId.equals(u.getCompanyId()))
                .filter(u -> {
                    if (cleanEmail.equalsIgnoreCase(u.getEmail())) return true;
                    String up = u.getPhone() != null ? u.getPhone().replaceAll("\\D", "") : "";
                    String u10 = up.length() > 10 ? up.substring(up.length() - 10) : up;
                    return !last10.isEmpty() && last10.equals(u10);
                })
                .findFirst()
                .orElse(null);

        Set<Role> roles = new HashSet<>();
        if (req.roleCodes() != null) {
            for (String code : req.roleCodes()) {
                roleRepo.findByCompanyIdAndCode(companyId, code).ifPresent(roles::add);
            }
        }
        if (roles.isEmpty()) {
            roleRepo.findAll().stream()
                    .filter(r -> companyId.equals(r.getCompanyId()))
                    .findFirst()
                    .ifPresent(roles::add);
        }

        if (user == null) {
            user = new User();
            user.setCompanyId(companyId);
            user.setEmail(cleanEmail);
        }
        user.setFullName(req.fullName().trim());
        if (!rawPhone.isEmpty()) user.setPhone(rawPhone);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setActive(true);
        if (!roles.isEmpty()) user.setRoles(roles);
        return toResponse(userRepo.save(user));
    }

    @Transactional
    public UserResponse updateStatus(UUID companyId, UUID userId, boolean active) {
        User user = userRepo.findById(userId)
                .filter(u -> companyId.equals(u.getCompanyId()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        user.setActive(active);
        return toResponse(userRepo.save(user));
    }

    private UserResponse toResponse(User u) {
        Set<String> roleCodes = u.getRoles().stream()
                .map(Role::getCode)
                .collect(Collectors.toSet());
        return new UserResponse(
                u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                u.isActive(), roleCodes, u.getLastLoginAt(), Instant.now()
        );
    }
}
