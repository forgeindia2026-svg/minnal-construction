package com.construction.cms.crm.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.crm.dto.CustomerRequest;
import com.construction.cms.crm.dto.CustomerResponse;
import com.construction.cms.crm.dto.EnquiryActionsDto.*;
import com.construction.cms.crm.dto.EnquiryResponse;
import com.construction.cms.crm.entity.Customer;
import com.construction.cms.crm.entity.Enquiry;
import com.construction.cms.crm.entity.EnquiryFollowup;
import com.construction.cms.crm.entity.SiteVisit;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.crm.repository.EnquiryFollowupRepository;
import com.construction.cms.crm.repository.EnquiryRepository;
import com.construction.cms.crm.repository.SiteVisitRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class CrmService {

    private final CustomerRepository customerRepo;
    private final EnquiryRepository enquiryRepo;
    private final EnquiryFollowupRepository followupRepo;
    private final SiteVisitRepository siteVisitRepo;

    public CrmService(
            CustomerRepository customerRepo,
            EnquiryRepository enquiryRepo,
            EnquiryFollowupRepository followupRepo,
            SiteVisitRepository siteVisitRepo
    ) {
        this.customerRepo = customerRepo;
        this.enquiryRepo = enquiryRepo;
        this.followupRepo = followupRepo;
        this.siteVisitRepo = siteVisitRepo;
    }

    public Page<CustomerResponse> listCustomers(UUID companyId, Pageable pageable) {
        return customerRepo.findByCompanyId(companyId, pageable).map(this::toCustomerResponse);
    }

    public CustomerResponse getCustomer(UUID companyId, UUID id) {
        Customer c = customerRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
        return toCustomerResponse(c);
    }

    @Transactional
    public CustomerResponse createCustomer(UUID companyId, UUID userId, CustomerRequest req) {
        long count = customerRepo.countByCompanyId(companyId) + 1;
        Customer c = new Customer();
        c.setCompanyId(companyId);
        c.setCustomerCode(String.format("CUST-%05d", count));
        c.setCustomerType(req.customerType() != null ? req.customerType() : "INDIVIDUAL");
        c.setName(req.name().trim());
        c.setPrimaryContact(req.primaryContact());
        c.setPhone(req.phone().replaceAll("[^0-9+]", ""));
        c.setAlternatePhone(req.alternatePhone());
        c.setEmail(req.email());
        c.setBillingAddress(req.billingAddress());
        c.setGstin(req.gstin());
        c.setNotes(req.notes());
        c.setCreatedBy(userId);
        c.setUpdatedBy(userId);
        return toCustomerResponse(customerRepo.save(c));
    }

    @Transactional
    public CustomerResponse updateCustomer(UUID companyId, UUID userId, UUID id, CustomerRequest req) {
        Customer c = customerRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
        if (req.customerType() != null) c.setCustomerType(req.customerType());
        c.setName(req.name().trim());
        c.setPrimaryContact(req.primaryContact());
        c.setPhone(req.phone().replaceAll("[^0-9+]", ""));
        c.setAlternatePhone(req.alternatePhone());
        c.setEmail(req.email());
        c.setBillingAddress(req.billingAddress());
        c.setGstin(req.gstin());
        c.setNotes(req.notes());
        c.setUpdatedBy(userId);
        c.setUpdatedAt(Instant.now());
        return toCustomerResponse(customerRepo.save(c));
    }

    public Page<EnquiryResponse> listEnquiries(UUID companyId, Pageable pageable) {
        return enquiryRepo.findByCompanyId(companyId, pageable).map(this::toEnquiryResponse);
    }

    public EnquiryResponse getEnquiry(UUID companyId, UUID id) {
        Enquiry e = enquiryRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        return toEnquiryResponse(e);
    }

    @Transactional
    public EnquiryResponse assignEnquiry(UUID companyId, UUID id, AssignRequest req) {
        Enquiry e = enquiryRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        e.setAssignedTo(req.assignedTo());
        if ("NEW".equals(e.getStatus())) {
            e.setStatus("ASSIGNED");
        }
        e.setUpdatedAt(Instant.now());
        return toEnquiryResponse(enquiryRepo.save(e));
    }

    @Transactional
    public EnquiryResponse updateEnquiryStatus(UUID companyId, UUID id, StatusRequest req) {
        Enquiry e = enquiryRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        e.setStatus(req.status().toUpperCase());
        e.setUpdatedAt(Instant.now());
        return toEnquiryResponse(enquiryRepo.save(e));
    }

    public List<EnquiryFollowup> listFollowups(UUID companyId, UUID enquiryId) {
        enquiryRepo.findByIdAndCompanyId(enquiryId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        return followupRepo.findByCompanyIdAndEnquiryIdOrderByCreatedAtDesc(companyId, enquiryId);
    }

    public List<SiteVisit> listSiteVisits(UUID companyId, UUID enquiryId) {
        enquiryRepo.findByIdAndCompanyId(enquiryId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        return siteVisitRepo.findByCompanyIdAndEnquiryIdOrderByScheduledAtDesc(companyId, enquiryId);
    }

    @Transactional
    public EnquiryFollowup addFollowup(UUID companyId, UUID userId, UUID enquiryId, FollowupRequest req) {
        enquiryRepo.findByIdAndCompanyId(enquiryId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        EnquiryFollowup f = new EnquiryFollowup();
        f.setCompanyId(companyId);
        f.setEnquiryId(enquiryId);
        f.setNotes(req.notes());
        f.setNextFollowupDate(req.nextFollowupDate());
        f.setCreatedBy(userId);
        return followupRepo.save(f);
    }

    @Transactional
    public SiteVisit scheduleSiteVisit(UUID companyId, UUID enquiryId, SiteVisitRequest req) {
        Enquiry e = enquiryRepo.findByIdAndCompanyId(enquiryId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        e.setStatus("SITE_VISIT_SCHEDULED");
        e.setUpdatedAt(Instant.now());

        SiteVisit visit = new SiteVisit();
        visit.setCompanyId(companyId);
        visit.setEnquiryId(enquiryId);
        visit.setProposedSite(req.proposedSite());
        visit.setScheduledAt(req.scheduledAt());
        visit.setAssignedStaffId(req.assignedStaffId());
        visit.setObservations(req.observations());
        return siteVisitRepo.save(visit);
    }

    @Transactional
    public CustomerResponse convertEnquiryToCustomer(UUID companyId, UUID userId, UUID enquiryId) {
        Enquiry e = enquiryRepo.findByIdAndCompanyId(enquiryId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        if (e.getCustomerId() != null) {
            return getCustomer(companyId, e.getCustomerId());
        }
        CustomerRequest req = new CustomerRequest(
                "INDIVIDUAL", e.getFullName(), e.getFullName(), e.getPhone(),
                null, e.getEmail(), e.getLocation(), null, e.getDescription()
        );
        CustomerResponse created = createCustomer(companyId, userId, req);
        e.setCustomerId(created.id());
        e.setUpdatedAt(Instant.now());
        return created;
    }

    private CustomerResponse toCustomerResponse(Customer c) {
        return new CustomerResponse(
                c.getId(), c.getCustomerCode(), c.getCustomerType(), c.getName(),
                c.getPrimaryContact(), c.getPhone(), c.getAlternatePhone(), c.getEmail(),
                c.getBillingAddress(), c.getGstin(), c.getStatus(), c.getCreatedAt()
        );
    }

    private EnquiryResponse toEnquiryResponse(Enquiry e) {
        return new EnquiryResponse(
                e.getId(), e.getReferenceNumber(), e.getCustomerId(), e.getFullName(),
                e.getPhone(), e.getEmail(), e.getLocation(), e.getServiceType(),
                e.getPropertyType(), e.getApproxArea(), e.getBudgetRange(),
                e.getStatus(), e.getAssignedTo(), e.getCreatedAt()
        );
    }
}
