package com.khidmati.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "notification_status")
public class NotificationStatus {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long notificationId;
    private String userEmail;
    private boolean isRead = false;

    public NotificationStatus() {}

    public NotificationStatus(Long notificationId, String userEmail, boolean isRead) {
        this.notificationId = notificationId;
        this.userEmail = userEmail;
        this.isRead = isRead;
    }

    public Long getId() { return id; }
    public Long getNotificationId() { return notificationId; }
    public String getUserEmail() { return userEmail; }
    public boolean isRead() { return isRead; }
    public void setRead(boolean read) { isRead = read; }
}
