package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String message;
    private LocalDateTime date;
    private String targetRole; // e.g. "Responsable SI"
    private boolean isRead = false;

    public Notification() {}
    public Notification(String message, String targetRole) {
        this.message = message;
        this.targetRole = targetRole;
        this.date = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getMessage() { return message; }
    public LocalDateTime getDate() { return date; }
    public String getTargetRole() { return targetRole; }
    public boolean isRead() { return isRead; }
    public void setRead(boolean read) { isRead = read; }
}
