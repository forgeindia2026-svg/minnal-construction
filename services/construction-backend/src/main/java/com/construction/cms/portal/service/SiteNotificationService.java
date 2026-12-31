package com.construction.cms.portal.service;

import com.construction.cms.crm.entity.Customer;
import com.construction.cms.crm.repository.CustomerRepository;
import com.construction.cms.portal.entity.SiteNotification;
import com.construction.cms.portal.repository.SiteNotificationRepository;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class SiteNotificationService {

    private final SiteNotificationRepository notificationRepository;
    private final ProjectRepository projectRepository;
    private final CustomerRepository customerRepository;

    public SiteNotificationService(
            SiteNotificationRepository notificationRepository,
            ProjectRepository projectRepository,
            CustomerRepository customerRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.projectRepository = projectRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional
    public void notifyProjectCustomer(UUID projectId, String alertType, String title, String message) {
        Project project = projectRepository.findById(projectId).orElse(null);
        if (project == null) return;
        Customer customer = customerRepository.findById(project.getCustomerId()).orElse(null);
        if (customer == null || customer.getPhone() == null) return;
        String phone = normalizeLast10(customer.getPhone());
        if (phone.length() < 8) return;

        SiteNotification n = new SiteNotification();
        n.setCompanyId(project.getCompanyId());
        n.setProjectId(projectId);
        n.setCustomerPhone(phone);
        n.setAlertType(alertType);
        n.setTitle(title);
        n.setMessage(message);
        notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public List<SiteNotification> listByPhone(String phone) {
        String p = normalizeLast10(phone);
        if (p.length() < 8) return List.of();
        return notificationRepository.findTop50ByCustomerPhoneOrderByCreatedAtDesc(p);
    }

    @Transactional
    public void markAllRead(String phone) {
        String p = normalizeLast10(phone);
        if (p.length() < 8) return;
        List<SiteNotification> list = notificationRepository.findTop50ByCustomerPhoneOrderByCreatedAtDesc(p);
        for (SiteNotification n : list) {
            if (!n.isRead()) {
                n.setRead(true);
            }
        }
        notificationRepository.saveAll(list);
    }

    private String normalizeLast10(String raw) {
        if (raw == null) return "";
        String d = raw.replaceAll("\\D", "");
        return d.length() > 10 ? d.substring(d.length() - 10) : d;
    }
}
