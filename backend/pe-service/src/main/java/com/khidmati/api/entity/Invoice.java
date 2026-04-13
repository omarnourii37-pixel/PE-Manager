package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
public class Invoice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String reference;
    private String peName;
    private BigDecimal amount;
    private String status; // PAYE, EN_ATTENTE
    private LocalDateTime dateGenerated;
    
    public Invoice() {}
    
    public Invoice(String reference, String peName, BigDecimal amount, String status) {
        this.reference = reference;
        this.peName = peName;
        this.amount = amount;
        this.status = status;
        this.dateGenerated = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public String getReference() { return reference; }
    public String getPeName() { return peName; }
    public BigDecimal getAmount() { return amount; }
    public String getStatus() { return status; }
    public LocalDateTime getDateGenerated() { return dateGenerated; }
}
