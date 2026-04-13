package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "contrats")
public class Contrat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pe_id", nullable = false)
    private PE pe;

    private LocalDate dateSignature;

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PE getPe() { return pe; }
    public void setPe(PE pe) { this.pe = pe; }

    public LocalDate getDateSignature() { return dateSignature; }
    public void setDateSignature(LocalDate dateSignature) { this.dateSignature = dateSignature; }
}
