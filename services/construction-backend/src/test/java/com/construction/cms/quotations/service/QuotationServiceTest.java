package com.construction.cms.quotations.service;

import com.construction.cms.crm.entity.Customer;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.quotations.dto.QuotationDtos.*;
import com.construction.cms.quotations.entity.Quotation;
import com.construction.cms.quotations.repository.QuotationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuotationServiceTest {

    @Mock private QuotationRepository quotationRepo;
    @Mock private CustomerRepository customerRepo;
    @Mock private ProjectRepository projectRepo;

    @InjectMocks
    private QuotationService quotationService;

    @Test
    void calculatesMonetaryTotalsAccurately() {
        UUID companyId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UUID customerId = UUID.randomUUID();

        when(customerRepo.findByIdAndCompanyId(customerId, companyId)).thenReturn(Optional.of(new Customer()));
        when(quotationRepo.countByCompanyId(companyId)).thenReturn(0L);
        when(quotationRepo.save(any(Quotation.class))).thenAnswer(inv -> inv.getArgument(0));

        QuotationRequest request = new QuotationRequest(
                customerId,
                null,
                "RESIDENTIAL",
                "Chennai",
                "Foundation & Framing",
                null,
                null,
                new BigDecimal("5000.00"),
                new BigDecimal("18.00"),
                LocalDate.now().plusDays(30),
                List.of(
                        new QuotationItemRequest("Excavation", "cu.m", new BigDecimal("10.000"), new BigDecimal("1500.00")),
                        new QuotationItemRequest("PCC Concrete", "cu.m", new BigDecimal("5.000"), new BigDecimal("5000.00"))
                )
        );

        QuotationResponse response = quotationService.create(companyId, userId, request);

        // Subtotal = 15000 + 25000 = 40000; Taxable = 40000 - 5000 = 35000; Tax (18%) = 6300; Total = 41300
        assertThat(response.quotationNumber()).isEqualTo("QTN-00001");
        assertThat(response.subtotal()).isEqualByComparingTo("40000.00");
        assertThat(response.taxAmount()).isEqualByComparingTo("6300.00");
        assertThat(response.totalAmount()).isEqualByComparingTo("41300.00");
        assertThat(response.status()).isEqualTo("DRAFT");
    }
}
