package com.construction.cms.portal.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.crm.entity.Customer;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.finance.repository.SiteCustomerPaymentRepository;
import com.construction.cms.portal.dto.CustomerPortalDtos.*;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.entity.ProjectStage;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.projects.repository.ProjectStageRepository;
import com.construction.cms.sites.entity.SiteReport;
import com.construction.cms.sites.entity.SiteReportPhoto;
import com.construction.cms.sites.repository.SiteReportPhotoRepository;
import com.construction.cms.sites.repository.SiteReportRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class CustomerPortalService {

    private final ProjectRepository projectRepository;
    private final CustomerRepository customerRepository;
    private final ProjectStageRepository stageRepository;
    private final SiteCustomerPaymentRepository paymentRepository;
    private final SiteReportRepository reportRepository;
    private final SiteReportPhotoRepository photoRepository;

    public CustomerPortalService(
            ProjectRepository projectRepository,
            CustomerRepository customerRepository,
            ProjectStageRepository stageRepository,
            SiteCustomerPaymentRepository paymentRepository,
            SiteReportRepository reportRepository,
            SiteReportPhotoRepository photoRepository
    ) {
        this.projectRepository = projectRepository;
        this.customerRepository = customerRepository;
        this.stageRepository = stageRepository;
        this.paymentRepository = paymentRepository;
        this.reportRepository = reportRepository;
        this.photoRepository = photoRepository;
    }

    @Transactional
    public String ensurePortalToken(UUID companyId, UUID projectId) {
        Project project = projectRepository.findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Site not found"));
        if (project.getPortalToken() == null || project.getPortalToken().isBlank()) {
            project.setPortalToken(UUID.randomUUID().toString().replace("-", ""));
            projectRepository.save(project);
        }
        return project.getPortalToken();
    }

    @Transactional
    public CustomerPortalResponse getByToken(String token) {
        Project project = projectRepository.findByPortalToken(token.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid or expired client portal link"));
        Customer customer = customerRepository.findById(project.getCustomerId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
        return buildPortalResponse(project, customer);
    }

    @Transactional
    public CustomerPortalResponse lookupByCodeAndPhone(String projectCode, String phone) {
        Project project = projectRepository.findByProjectCodeIgnoreCase(projectCode.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No site found with code " + projectCode));
        Customer customer = customerRepository.findById(project.getCustomerId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));

        String inputDigits = normalizeLast10Digits(phone);
        String storedDigits = normalizeLast10Digits(customer.getPhone());
        if (inputDigits.length() < 8 || !inputDigits.equals(storedDigits)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Mobile number does not match this site");
        }
        return buildPortalResponse(project, customer);
    }

    @Transactional
    public CustomerPortalResponse lookupByPhone(String phone) {
        String inputDigits = normalizeLast10Digits(phone);
        if (inputDigits.length() < 8) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a valid mobile number");
        }
        List<Customer> matchedCustomers = customerRepository.findAll().stream()
                .filter(c -> inputDigits.equals(normalizeLast10Digits(c.getPhone())))
                .toList();
        if (matchedCustomers.isEmpty()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "No site found for this mobile number");
        }
        var customerIds = matchedCustomers.stream().map(Customer::getId).collect(java.util.stream.Collectors.toSet());
        Project project = projectRepository.findAll().stream()
                .filter(p -> customerIds.contains(p.getCustomerId()))
                .max(Comparator.comparing(Project::getCreatedAt))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No active site found for this mobile number"));
        Customer customer = matchedCustomers.stream()
                .filter(c -> c.getId().equals(project.getCustomerId()))
                .findFirst()
                .orElse(matchedCustomers.get(0));
        return buildPortalResponse(project, customer);
    }

    @Transactional(readOnly = true)
    public String getApprovedReportPhotoStoredPath(UUID photoId) {
        SiteReportPhoto photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Photo not found"));
        reportRepository.findById(photo.getSiteReportId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Report not found"));
        if (photo.getStoredPath() != null && photo.getStoredPath().startsWith("http")) {
            return photo.getStoredPath();
        }
        Path path = Paths.get(photo.getStoredPath());
        if (!Files.exists(path)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Photo file missing");
        }
        return photo.getStoredPath();
    }

    private CustomerPortalResponse buildPortalResponse(Project project, Customer customer) {
        UUID companyId = project.getCompanyId();
        UUID projectId = project.getId();

        List<ProjectStage> stages = stageRepository.findByCompanyIdAndProjectIdOrderByStageOrderAsc(companyId, projectId);
        if (stages.isEmpty()) {
            stages = seedDefaultStages(companyId, projectId);
        }
        int overallProgress = stages.isEmpty()
                ? 0
                : (int) Math.round(stages.stream()
                        .mapToInt(s -> s.getProgressPercent() != null ? s.getProgressPercent().intValue() : 0)
                        .average()
                        .orElse(0));

        List<PortalStageItem> stageItems = stages.stream()
                .map(s -> new PortalStageItem(
                        s.getId(),
                        s.getStageOrder(),
                        s.getName(),
                        s.getDescription(),
                        s.getStatus(),
                        s.getProgressPercent() != null ? s.getProgressPercent().intValue() : 0))
                .toList();

        BigDecimal contractValue = project.getContractValue() != null ? project.getContractValue() : BigDecimal.ZERO;
        BigDecimal totalPaid = paymentRepository.sumAmountByCompanyAndProject(companyId, projectId);
        BigDecimal balancePending = contractValue.subtract(totalPaid);

        List<PortalPaymentItem> payments = paymentRepository
                .findByCompanyIdAndProjectIdOrderByPaymentDateDescCreatedAtDesc(companyId, projectId)
                .stream()
                .map(p -> new PortalPaymentItem(
                        p.getId(), p.getPaymentDate(), p.getAmount(), p.getPaymentMethod(), p.getReferenceNumber()))
                .toList();

        List<PortalDailyUpdateItem> dailyUpdates = reportRepository
                .findByCompanyId(companyId, PageRequest.of(0, 200))
                .getContent()
                .stream()
                .filter(r -> r.getProjectId().equals(projectId))
                .filter(r -> "APPROVED".equals(r.getStatus()))
                .sorted(Comparator.comparing(SiteReport::getReportDate).reversed())
                .limit(90)
                .map(r -> {
                    List<PortalPhotoItem> photos = photoRepository
                            .findByCompanyIdAndSiteReportIdOrderByCreatedAtDesc(companyId, r.getId())
                            .stream()
                            .map(ph -> new PortalPhotoItem(ph.getId(), ph.getFileName(), ph.getCaption()))
                            .toList();
                    return new PortalDailyUpdateItem(
                            r.getId(),
                            r.getReportDate(),
                            r.getWeather(),
                            r.getWorkSummary(),
                            r.getWorkforceCount(),
                            photos
                    );
                })
                .toList();

        return new CustomerPortalResponse(
                project.getProjectCode(),
                project.getProjectName(),
                customer.getName(),
                project.getProjectCategory(),
                project.getCity(),
                project.getSiteAddress(),
                project.getStatus(),
                project.getStartDate(),
                project.getTargetCompletionDate(),
                overallProgress,
                contractValue,
                totalPaid,
                balancePending,
                stageItems,
                payments,
                dailyUpdates
        );
    }

    private List<ProjectStage> seedDefaultStages(UUID companyId, UUID projectId) {
        String[][] defaults = {
                {"Site Marking & Excavation", "Layout marking, earthwork & anti-termite treatment"},
                {"Foundation & Plinth Beam", "PCC bed, footing reinforcement & plinth concrete"},
                {"Columns, Beams & Lintels", "Superstructure RCC pillars, lintels & sill bands"},
                {"Roof Slab & Curing", "Shuttering, slab steel & concrete pouring with curing"},
                {"Brickwork & Plastering", "Masonry walls, internal & external cement plastering"},
                {"Electrical & Plumbing", "Concealed wiring conduits, water lines & drainage"},
                {"Flooring, Painting & Doors", "Tiles/granite laying, putty, primer, paint & joinery"},
                {"Final Finishing & Handover", "Sanitaryware, switches, deep cleaning & key handover"}
        };
        List<ProjectStage> created = new java.util.ArrayList<>();
        for (int i = 0; i < defaults.length; i++) {
            ProjectStage st = new ProjectStage();
            st.setCompanyId(companyId);
            st.setProjectId(projectId);
            st.setStageOrder(i + 1);
            st.setName(defaults[i][0]);
            st.setDescription(defaults[i][1]);
            st.setStatus("PENDING");
            st.setProgressPercent(BigDecimal.ZERO);
            created.add(st);
        }
        return stageRepository.saveAll(created);
    }

    private String normalizeLast10Digits(String raw) {
        if (raw == null) return "";
        String digits = raw.replaceAll("\\D", "");
        return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
    }
}
