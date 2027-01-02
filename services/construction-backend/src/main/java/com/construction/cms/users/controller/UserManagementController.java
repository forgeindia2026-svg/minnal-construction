package com.construction.cms.users.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.users.dto.UserDtos.*;
import com.construction.cms.users.service.UserManagementService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasAuthority('user.manage')")
public class UserManagementController {

    private final UserManagementService userService;

    public UserManagementController(UserManagementService userService) {
        this.userService = userService;
    }

    @GetMapping("/roles")
    public ApiResponse<List<RoleResponse>> listRoles(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(userService.listRoles(principal.getCompanyId()));
    }

    @GetMapping("/users")
    public ApiResponse<List<UserResponse>> listUsers(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(userService.listUsers(principal.getCompanyId()));
    }

    @PostMapping("/users")
    public ApiResponse<UserResponse> createUser(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateUserRequest request
    ) {
        return ApiResponse.ok("User created", userService.createUser(principal.getCompanyId(), request));
    }

    @PostMapping("/users/upsert-login")
    public ApiResponse<UserResponse> upsertEmployeeLogin(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateUserRequest request
    ) {
        return ApiResponse.ok("Login saved", userService.upsertEmployeeLogin(principal.getCompanyId(), request));
    }

    @PatchMapping("/users/{id}/status")
    public ApiResponse<UserResponse> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody UpdateUserStatusRequest request
    ) {
        return ApiResponse.ok("User status updated",
                userService.updateStatus(principal.getCompanyId(), id, request.active()));
    }
}
