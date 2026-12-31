package com.construction.cms.portal.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.portal.entity.SiteNotification;
import com.construction.cms.portal.service.SiteNotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SiteNotificationController {

    private final SiteNotificationService notificationService;

    public SiteNotificationController(SiteNotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/public/portal/notifications")
    public ApiResponse<List<SiteNotification>> listNotifications(@RequestParam String phone) {
        return ApiResponse.ok(notificationService.listByPhone(phone));
    }

    @PostMapping("/public/portal/notifications/mark-read")
    public ApiResponse<Void> markRead(@RequestParam String phone) {
        notificationService.markAllRead(phone);
        return ApiResponse.ok("Marked as read", null);
    }
}
