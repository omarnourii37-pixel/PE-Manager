package com.khidmati.api.controller;

import com.khidmati.api.entity.Notification;
import com.khidmati.api.entity.NotificationStatus;
import com.khidmati.api.repository.NotificationRepository;
import com.khidmati.api.repository.NotificationStatusRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.lang.NonNull;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationStatusRepository statusRepository;

    @GetMapping
    public List<Map<String, Object>> getRecentByRole(@RequestParam String role, @RequestParam String email) {
        List<Notification> notifications = notificationRepository.findTop5ByTargetRoleOrderByDateDesc(role);
        
        return notifications.stream().map(n -> {
            boolean isRead = statusRepository.findByNotificationIdAndUserEmail(n.getId(), email)
                    .map(NotificationStatus::isRead)
                    .orElse(false);
            
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", n.getId());
            map.put("message", n.getMessage());
            map.put("date", n.getDate());
            map.put("targetRole", n.getTargetRole());
            map.put("isRead", isRead);
            return map;
        }).collect(Collectors.toList());
    }

    @PutMapping("/{id}/read")
    public void markAsRead(@NonNull @PathVariable Long id, @RequestParam String email) {
        NotificationStatus status = statusRepository.findByNotificationIdAndUserEmail(id, email)
                .orElse(new NotificationStatus(id, email, true));
        status.setRead(true);
        statusRepository.save(status);
    }

    @PutMapping("/read-all")
    public void markAllAsRead(@RequestParam String role, @RequestParam String email) {
        List<Notification> notifications = notificationRepository.findByTargetRoleOrderByDateDesc(role);
        notifications.forEach(n -> {
            NotificationStatus status = statusRepository.findByNotificationIdAndUserEmail(n.getId(), email)
                .orElse(new NotificationStatus(n.getId(), email, true));
            status.setRead(true);
            statusRepository.save(status);
        });
    }
}
