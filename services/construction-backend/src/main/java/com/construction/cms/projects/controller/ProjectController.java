package com.construction.cms.projects.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.projects.dto.ProjectDtos.*;
import com.construction.cms.projects.entity.ProjectMember;
import com.construction.cms.projects.entity.ProjectStage;
import com.construction.cms.projects.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('project.view')")
    public ApiResponse<Page<ProjectResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(projectService.list(principal.getCompanyId(), pageable));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('project.create')")
    public ApiResponse<ProjectResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProjectRequest request
    ) {
        return ApiResponse.ok("Project created",
                projectService.create(principal.getCompanyId(), principal.getUserId(), request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('project.view')")
    public ApiResponse<ProjectResponse> get(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(projectService.get(principal.getCompanyId(), id));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAuthority('project.update')")
    public ApiResponse<ProjectResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody ProjectDtos.ProjectUpdateRequest req
    ) {
        return ApiResponse.ok("Project updated", projectService.updateProject(principal.getCompanyId(), principal.getUserId(), id, req));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('project.update')")
    public ApiResponse<ProjectResponse> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody ProjectStatusRequest request
    ) {
        return ApiResponse.ok("Project status updated",
                projectService.updateStatus(principal.getCompanyId(), principal.getUserId(), id, request));
    }

    @GetMapping("/{id}/members")
    @PreAuthorize("hasAuthority('project.view')")
    public ApiResponse<List<ProjectMember>> listMembers(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(projectService.listMembers(principal.getCompanyId(), id));
    }

    @PostMapping("/{id}/members")
    @PreAuthorize("hasAuthority('project.assign')")
    public ApiResponse<ProjectMember> addMember(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody ProjectMemberRequest request
    ) {
        return ApiResponse.ok("Member assigned",
                projectService.addMember(principal.getCompanyId(), id, request));
    }

    @GetMapping("/{id}/stages")
    @PreAuthorize("hasAuthority('project.view')")
    public ApiResponse<List<ProjectStage>> listStages(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(projectService.listStages(principal.getCompanyId(), id));
    }

    @PostMapping("/{id}/stages")
    @PreAuthorize("hasAuthority('project.update')")
    public ApiResponse<ProjectStage> addStage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody ProjectStageRequest request
    ) {
        return ApiResponse.ok("Stage created",
                projectService.addStage(principal.getCompanyId(), id, request));
    }

    @PatchMapping("/{id}/stages/{stageId}")
    @PreAuthorize("hasAuthority('project.update')")
    public ApiResponse<ProjectStage> updateStage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @PathVariable UUID stageId,
            @RequestBody ProjectStageUpdateRequest request
    ) {
        return ApiResponse.ok("Stage updated",
                projectService.updateStage(principal.getCompanyId(), id, stageId, request));
    }
}
