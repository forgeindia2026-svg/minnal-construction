package com.construction.cms.finance.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.finance.dto.SiteFinanceDtos.SiteFinanceSummaryResponse;
import com.construction.cms.finance.service.SiteFinanceService;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/finance")
public class CompanyFinanceController {

    private final ProjectRepository projectRepo;
    private final SiteFinanceService siteFinanceService;

    public CompanyFinanceController(ProjectRepository projectRepo, SiteFinanceService siteFinanceService) {
        this.projectRepo = projectRepo;
        this.siteFinanceService = siteFinanceService;
    }

    public record CompanyFinanceSummary(
            BigDecimal totalContractValue,
            BigDecimal totalCollected,
            BigDecimal totalPending,
            BigDecimal totalExpenses,
            List<SiteFinanceSummaryResponse> sites
    ) {}

    @GetMapping("/company-summary")
    public ApiResponse<CompanyFinanceSummary> getCompanySummary(@AuthenticationPrincipal UserPrincipal principal) {
        List<Project> projects = projectRepo.findByCompanyId(principal.getCompanyId(), Pageable.unpaged()).getContent();
        List<SiteFinanceSummaryResponse> siteSummaries = projects.stream()
                .map(p -> siteFinanceService.getSummary(principal.getCompanyId(), p.getId()))
                .toList();

        BigDecimal totalContract = BigDecimal.ZERO;
        BigDecimal totalCollected = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;
        BigDecimal totalExpenses = BigDecimal.ZERO;

        for (SiteFinanceSummaryResponse s : siteSummaries) {
            totalContract = totalContract.add(s.contractValue());
            totalCollected = totalCollected.add(s.totalPaidByCustomer());
            totalPending = totalPending.add(s.balancePending());
            totalExpenses = totalExpenses.add(s.totalExpenses());
        }

        return ApiResponse.ok(new CompanyFinanceSummary(
                totalContract, totalCollected, totalPending, totalExpenses, siteSummaries
        ));
    }
}
