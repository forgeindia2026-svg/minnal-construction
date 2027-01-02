package com.construction.cms.projects.service;

import com.construction.cms.auth.entity.User;
import com.construction.cms.auth.repository.UserRepository;
import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.employees.entity.Employee;
import com.construction.cms.employees.repository.EmployeeRepository;
import com.construction.cms.projects.dto.ProjectDtos.*;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.entity.ProjectMember;
import com.construction.cms.projects.entity.ProjectStage;
import com.construction.cms.projects.repository.ProjectMemberRepository;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.projects.repository.ProjectStageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepo;
    private final ProjectMemberRepository memberRepo;
    private final ProjectStageRepository stageRepo;
    private final CustomerRepository customerRepo;
    private final EmployeeRepository employeeRepo;
    private final UserRepository userRepo;

    public ProjectService(
            ProjectRepository projectRepo,
            ProjectMemberRepository memberRepo,
            ProjectStageRepository stageRepo,
            CustomerRepository customerRepo,
            EmployeeRepository employeeRepo,
            UserRepository userRepo
    ) {
        this.projectRepo = projectRepo;
        this.memberRepo = memberRepo;
        this.stageRepo = stageRepo;
        this.customerRepo = customerRepo;
        this.employeeRepo = employeeRepo;
        this.userRepo = userRepo;
    }

    public Page<ProjectResponse> list(UUID companyId, Pageable pageable) {
        return projectRepo.findByCompanyId(companyId, pageable).map(this::toResponse);
    }

    /**
     * Returns null if the user is allowed to view all company projects,
     * otherwise returns the set of project IDs assigned to this user.
     */
    public Set<UUID> getAssignedProjectIds(UserPrincipal principal) {
        UUID companyId = principal.getCompanyId();
        Set<String> roles = principal.getRoleCodes();
        boolean seeAll = roles.contains("SUPER_ADMIN")
                || roles.contains("ADMIN")
                || roles.contains("ACCOUNTANT")
                || roles.contains("PURCHASE_MANAGER")
                || roles.contains("SALES_EXECUTIVE");
        if (seeAll) {
            return null;
        }

        UUID userId = principal.getUserId();
        Set<UUID> assignedProjectIds = new HashSet<>();
        for (ProjectMember m : memberRepo.findByCompanyIdAndUserId(companyId, userId)) {
            assignedProjectIds.add(m.getProjectId());
        }

        String userPhone = userRepo.findById(userId).map(User::getPhone).orElse(null);
        String userEmail = principal.getEmail();
        for (Employee emp : employeeRepo.findByCompanyIdOrderByCreatedAtDesc(companyId)) {
            if (emp.getAssignedProjectId() == null) continue;
            boolean phoneMatch = userPhone != null && !userPhone.isBlank() && userPhone.equals(emp.getPhone());
            boolean emailMatch = userEmail != null && emp.getEmail() != null && userEmail.equalsIgnoreCase(emp.getEmail());
            if (phoneMatch || emailMatch) {
                assignedProjectIds.add(emp.getAssignedProjectId());
            }
        }

        for (Project p : projectRepo.findByCompanyId(companyId, Pageable.unpaged()).getContent()) {
            if (userId.equals(p.getProjectManagerId())) {
                assignedProjectIds.add(p.getId());
            }
        }
        return assignedProjectIds;
    }

    public Page<ProjectResponse> listForUser(UserPrincipal principal, Pageable pageable) {
        UUID companyId = principal.getCompanyId();
        Set<UUID> assignedProjectIds = getAssignedProjectIds(principal);
        if (assignedProjectIds == null) {
            return list(companyId, pageable);
        }

        List<ProjectResponse> filtered = projectRepo.findByCompanyId(companyId, Pageable.unpaged())
                .getContent()
                .stream()
                .filter(p -> assignedProjectIds.contains(p.getId()))
                .map(this::toResponse)
                .toList();

        if (pageable.isUnpaged()) {
            return new PageImpl<>(filtered, pageable, filtered.size());
        }
        int start = (int) Math.min(pageable.getOffset(), filtered.size());
        int end = Math.min(start + pageable.getPageSize(), filtered.size());
        return new PageImpl<>(filtered.subList(start, end), pageable, filtered.size());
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
    public ProjectResponse updateProject(UUID companyId, UUID userId, UUID id, ProjectUpdateRequest req) {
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
