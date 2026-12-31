package com.construction.cms.users.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public class UserDtos {

    public record RoleResponse(UUID id, String code, String name, String description) {}

    public record UserResponse(
            UUID id,
            String fullName,
            String email,
            String phone,
            boolean active,
            Set<String> roles,
            Instant lastLoginAt,
            Instant createdAt
    ) {}

    public record CreateUserRequest(
            @NotBlank(message = "Full name is required") String fullName,
            @NotBlank(message = "Email is required") @Email String email,
            String phone,
            @NotBlank @Size(min = 8, message = "Password must be at least 8 characters") String password,
            @NotEmpty(message = "At least one role is required") Set<String> roleCodes
    ) {}

    public record UpdateUserStatusRequest(boolean active) {}
}
