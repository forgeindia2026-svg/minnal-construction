package com.construction.cms.quotations.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.quotations.dto.QuotationDtos.*;
import com.construction.cms.quotations.entity.Quotation;
import com.construction.cms.quotations.entity.QuotationItem;
import com.construction.cms.quotations.repository.QuotationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class QuotationService {

    private static final BigDecimal HUNDRED = new BigDecimal("100");

    private final QuotationRepository quotationRepo;
    private final CustomerRepository customerRepo;
    private final ProjectRepository projectRepo;

    public QuotationService(
            QuotationRepository quotationRepo,
            CustomerRepository customerRepo,
            ProjectRepository projectRepo
    ) {
        this.quotationRepo = quotationRepo;
        this.customerRepo = customerRepo;
        this.projectRepo = projectRepo;
    }

    @Transactional(readOnly = true)
    public Page<QuotationResponse> list(UUID companyId, Pageable pageable) {
        return quotationRepo.findByCompanyId(companyId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public QuotationResponse get(UUID companyId, UUID id) {
        return toResponse(findOwned(companyId, id));
    }

    @Transactional
    public QuotationResponse create(UUID companyId, UUID userId, QuotationRequest req) {
        customerRepo.findByIdAndCompanyId(req.customerId(), companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));

        long count = quotationRepo.countByCompanyId(companyId) + 1;
        String number = String.format("QTN-%05d", count);

        Quotation q = new Quotation();
        q.setCompanyId(companyId);
        q.setQuotationNumber(number);
        q.setRevisionNumber(1);
        q.setCreatedBy(userId);
        q.setUpdatedBy(userId);
        applyDetailsAndTotals(q, req);
        return toResponse(quotationRepo.save(q));
    }

    @Transactional
    public QuotationResponse createRevision(UUID companyId, UUID userId, UUID sourceId, QuotationRequest req) {
        Quotation source = findOwned(companyId, sourceId);
        int nextRev = quotationRepo.findMaxRevisionNumber(companyId, source.getQuotationNumber()).orElse(1) + 1;

        Quotation rev = new Quotation();
        rev.setCompanyId(companyId);
        rev.setQuotationNumber(source.getQuotationNumber());
        rev.setRevisionNumber(nextRev);
        rev.setParentQuotationId(source.getId());
        rev.setCreatedBy(userId);
        rev.setUpdatedBy(userId);
        applyDetailsAndTotals(rev, req);
        return toResponse(quotationRepo.save(rev));
    }

    @Transactional
    public QuotationResponse transition(UUID companyId, UUID userId, UUID id, String expectedFrom, String toStatus) {
        Quotation q = findOwned(companyId, id);
        if (!expectedFrom.equals(q.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Quotation must be in " + expectedFrom + " status to transition to " + toStatus);
        }
        q.setStatus(toStatus);
        q.setUpdatedBy(userId);
        q.setUpdatedAt(Instant.now());
        return toResponse(quotationRepo.save(q));
    }

    @Transactional
    public void deleteDraft(UUID companyId, UUID id) {
        Quotation q = findOwned(companyId, id);
        if (!"DRAFT".equals(q.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only DRAFT quotations can be deleted");
        }
        quotationRepo.delete(q);
    }

    @Transactional
    public UUID convertToProject(UUID companyId, UUID userId, UUID quotationId, ConvertToProjectRequest req) {
        Quotation q = findOwned(companyId, quotationId);
        if (!"ACCEPTED".equals(q.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only ACCEPTED quotations can be converted to a project");
        }

        long count = projectRepo.countByCompanyId(companyId) + 1;
        Project p = new Project();
        p.setCompanyId(companyId);
        p.setProjectCode(String.format("PRJ-%05d", count));
        p.setProjectName(req.projectName().trim());
        p.setCustomerId(q.getCustomerId());
        p.setQuotationId(q.getId());
        p.setProjectCategory(q.getProjectCategory());
        p.setDescription(q.getScopeOfWork());
        p.setSiteAddress(q.getSiteAddress());
        p.setStartDate(req.startDate());
        p.setTargetCompletionDate(req.targetCompletionDate());
        p.setContractValue(q.getTotalAmount());
        p.setApprovedBudget(req.approvedBudget() != null ? req.approvedBudget() : q.getTotalAmount());
        p.setProjectManagerId(req.projectManagerId());
        p.setStatus("PLANNING");
        p.setCreatedBy(userId);
        p.setUpdatedBy(userId);
        Project saved = projectRepo.save(p);

        q.setStatus("CONVERTED");
        q.setUpdatedBy(userId);
        q.setUpdatedAt(Instant.now());
        quotationRepo.save(q);

        return saved.getId();
    }

    private void applyDetailsAndTotals(Quotation q, QuotationRequest req) {
        q.setCustomerId(req.customerId());
        q.setEnquiryId(req.enquiryId());
        q.setProjectCategory(req.projectCategory());
        q.setSiteAddress(req.siteAddress());
        q.setScopeOfWork(req.scopeOfWork());
        q.setExclusions(req.exclusions());
        q.setTermsAndConditions(req.termsAndConditions());
        q.setValidityDate(req.validityDate());

        q.getItems().clear();
        BigDecimal subtotal = BigDecimal.ZERO;
        int order = 1;
        for (QuotationItemRequest itemReq : req.items()) {
            BigDecimal lineAmount = itemReq.quantity()
                    .multiply(itemReq.unitRate())
                    .setScale(2, RoundingMode.HALF_UP);
            QuotationItem item = new QuotationItem();
            item.setQuotation(q);
            item.setItemOrder(order++);
            item.setDescription(itemReq.description());
            item.setUnit(itemReq.unit());
            item.setQuantity(itemReq.quantity());
            item.setUnitRate(itemReq.unitRate().setScale(2, RoundingMode.HALF_UP));
            item.setLineAmount(lineAmount);
            q.getItems().add(item);
            subtotal = subtotal.add(lineAmount);
        }

        BigDecimal discount = req.discountAmount() != null
                ? req.discountAmount().setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        BigDecimal taxable = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal taxPct = req.taxPercent() != null
                ? req.taxPercent().setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        BigDecimal taxAmount = taxable.multiply(taxPct).divide(HUNDRED, 2, RoundingMode.HALF_UP);
        BigDecimal total = taxable.add(taxAmount).setScale(2, RoundingMode.HALF_UP);

        q.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        q.setDiscountAmount(discount);
        q.setTaxPercent(taxPct);
        q.setTaxAmount(taxAmount);
        q.setTotalAmount(total);
    }

    private Quotation findOwned(UUID companyId, UUID id) {
        return quotationRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Quotation not found"));
    }

    private QuotationResponse toResponse(Quotation q) {
        List<QuotationItemResponse> itemDtos = q.getItems().stream()
                .map(i -> new QuotationItemResponse(
                        i.getId(), i.getItemOrder(), i.getDescription(), i.getUnit(),
                        i.getQuantity(), i.getUnitRate(), i.getLineAmount()
                ))
                .toList();
        return new QuotationResponse(
                q.getId(), q.getQuotationNumber(), q.getRevisionNumber(), q.getParentQuotationId(),
                q.getCustomerId(), q.getEnquiryId(), q.getProjectCategory(), q.getSiteAddress(),
                q.getScopeOfWork(), q.getSubtotal(), q.getDiscountAmount(), q.getTaxPercent(),
                q.getTaxAmount(), q.getTotalAmount(), q.getValidityDate(), q.getStatus(),
                itemDtos, q.getCreatedAt()
        );
    }
}
