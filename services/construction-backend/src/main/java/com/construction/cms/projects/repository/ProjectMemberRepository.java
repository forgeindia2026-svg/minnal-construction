package com.construction.cms.projects.repository;

import com.construction.cms.projects.entity.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, UUID> {
    List<ProjectMember> findByCompanyIdAndProjectId(UUID companyId, UUID projectId);
    List<ProjectMember> findByCompanyIdAndUserId(UUID companyId, UUID userId);
}
