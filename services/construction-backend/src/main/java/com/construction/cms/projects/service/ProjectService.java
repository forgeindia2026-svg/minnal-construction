package com.construction.cms.projects.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.projects.dto.ProjectDtos.*;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.entity.ProjectMember;
import com.construction.cms.projects.entity.ProjectStage;
import com.construction.cms.projects.repository.ProjectMemberRepository;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.projects.repository.ProjectStageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepo;
    private final ProjectMemberRepository memberRepo;
    private final ProjectStageRepository stageRepo;
    private final CustomerRepository customerRepo;

    public ProjectService(
            ProjectRepository projectRepo,
            ProjectMemberRepository memberRepo,
            ProjectStageRepository stageRepo,
            CustomerRepository customerRepo
    ) {
        this.projectRepo = projectRepo;
        this.memberRepo = memberRepo;
        this.stageRepo = stageRepo;
        this.customerRepo = customerRepo;
    }

    public Page<ProjectResponse> list(UUID companyId, Pageable pageable) {
        return projectRepo.findByCompanyId(companyId, pageable).map(this::toResponse);
    }

    public ProjectResponse get(UUID companyId, UUID id) {
        return toResponse(findOwned(companyId, id));
    }

    @Transactional
    public ProjectResponse create(UUID companyId, UUID userId, ProjectRequest req) {
        customerRepo.findByIdAndCompanyId(req.customerId(), companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));

        long count = projectRepo.countByCompanyId(companyId) + 1;
        Project p = new Project();
        p.setCompanyId(companyId);
        p.setProjectCode(String.format("PRJ-%05d", count));
        p.setProjectName(req.projectName().trim());
        p.setCustomerId(req.customerId());
        p.setProjectCategory(req.projectCategory());
        p.setDescription(req.description());
        p.setSiteAddress(req.siteAddress());
        p.setCity(req.city());
        p.setState(req.state());
        p.setPinCode(req.pinCode());
        p.setStartDate(req.startDate());
        p.setTargetCompletionDate(req.targetCompletionDate());
        p.setApprovedBudget(req.approvedBudget() != null ? req.approvedBudget() : BigDecimal.ZERO);
        p.setContractValue(req.contractValue() != null ? req.contractValue() : BigDecimal.ZERO);
        p.setProjectManagerId(req.projectManagerId());
        if (req.priority() != null) p.setPriority(req.priority().toUpperCase());
        p.setCreatedBy(userId);
        p.setUpdatedBy(userId);
        return toResponse(projectRepo.save(p));
    }

    @Transactional
    public ProjectResponse updateProject(UUID companyId, UUID userId, UUID id, ProjectDtos.ProjectUpdateRequest req) {
        Project p = findOwned(companyId, id);
        if (req.projectName() != null && !req.projectName().isBlank()) p.setProjectName(req.projectName().trim());
        if (req.city() != null) p.setCity(req.city().trim());
        if (req.contractValue() != null) p.setContractValue(req.contractValue());
        if (req.approvedBudget() != null) p.setApprovedBudget(req.approvedBudget());
        p.setUpdatedBy(userId);
        p.setUpdatedAt(Instant.now());
        return toResponse(projectRepo.save(p));
    }

    @Transactional
    public ProjectResponse updateStatus(UUID companyId, UUID userId, UUID id, ProjectStatusRequest req) {
        Project p = findOwned(companyId, id);
        p.setStatus(req.status().toUpperCase());
        p.setUpdatedBy(userId);
        p.setUpdatedAt(Instant.now());
        return toResponse(projectRepo.save(p));
    }

    public List<ProjectMember> listMembers(UUID companyId, UUID projectId) {
        findOwned(companyId, projectId);
        return memberRepo.findByCompanyIdAndProjectId(companyId, projectId);
    }

    @Transactional
    public ProjectMember addMember(UUID companyId, UUID projectId, ProjectMemberRequest req) {
        findOwned(companyId, projectId);
        ProjectMember m = new ProjectMember();
        m.setCompanyId(companyId);
        m.setProjectId(projectId);
        m.setUserId(req.userId());
        m.setProjectRole(req.projectRole());
        return memberRepo.save(m);
    }

    public List<ProjectStage> listStages(UUID companyId, UUID projectId) {
        findOwned(companyId, projectId);
        return stageRepo.findByCompanyIdAndProjectIdOrderByStageOrderAsc(companyId, projectId);
    }

    @Transactional
    public ProjectStage addStage(UUID companyId, UUID projectId, ProjectStageRequest req) {
        findOwned(companyId, projectId);
        ProjectStage s = new ProjectStage();
        s.setCompanyId(companyId);
        s.setProjectId(projectId);
        s.setStageOrder(req.stageOrder());
        s.setName(req.name().trim());
        s.setDescription(req.description());
        s.setPlannedStart(req.plannedStart());
        s.setPlannedEnd(req.plannedEnd());
        return stageRepo.save(s);
    }

    @Transactional
    public ProjectStage updateStage(UUID companyId, UUID projectId, UUID stageId, ProjectStageUpdateRequest req) {
        ProjectStage s = stageRepo.findByIdAndCompanyIdAndProjectId(stageId, companyId, projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project stage not found"));
        if (req.status() != null) s.setStatus(req.status().toUpperCase());
        if (req.progressPercent() != null) s.setProgressPercent(req.progressPercent());
        if (req.actualStart() != null) s.setActualStart(req.actualStart());
        if (req.actualEnd() != null) s.setActualEnd(req.actualEnd());
        s.setUpdatedAt(Instant.now());
        return stageRepo.save(s);
    }

    private Project findOwned(UUID companyId, UUID id) {
        return projectRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    private ProjectResponse toResponse(Project p) {
        return new ProjectResponse(
                p.getId(), p.getProjectCode(), p.getProjectName(), p.getCustomerId(),
                p.getQuotationId(), p.getProjectCategory(), p.getSiteAddress(), p.getCity(),
                p.getStartDate(), p.getTargetCompletionDate(), p.getApprovedBudget(),
                p.getContractValue(), p.getProjectManagerId(), p.getPriority(),
                p.getStatus(), p.getCreatedAt()
        );
    }
}
