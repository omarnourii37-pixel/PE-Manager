package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String action;
    private String userEmail;
    private LocalDateTime date;

    public AuditLog() {}
    public AuditLog(String action, String userEmail) {
        this.action = action;
        this.userEmail = userEmail;
        this.date = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getAction() { return action; }
    public String getUserEmail() { return userEmail; }
    public LocalDateTime getDate() { return date; }
}
