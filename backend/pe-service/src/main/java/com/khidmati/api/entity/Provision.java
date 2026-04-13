package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "provisions")
public class Provision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "pe_id", nullable = false)
    private PE pe;

    private BigDecimal solde;

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PE getPe() { return pe; }
    public void setPe(PE pe) { this.pe = pe; }

    public BigDecimal getSolde() { return solde; }
    public void setSolde(BigDecimal solde) { this.solde = solde; }
}
