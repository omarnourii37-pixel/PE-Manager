package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pe_id", nullable = false)
    private PE pe;

    private BigDecimal montant;
    private String type; // e.g. DEPOT, RETRAIT
    private LocalDateTime dateTransaction;
    private String statut; // RAPPROCHEE, ECART, ANNULATION_DEMANDEE, ANNULATION_REJETEE, ANNULEE, FACTUREE
    private String motifAnnulation;
    private String recuUrl;
    private String facturier; // e.g. LYDEC, IAM
    private String dp; // Direction Provinciale

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PE getPe() { return pe; }
    public void setPe(PE pe) { this.pe = pe; }

    public BigDecimal getMontant() { return montant; }
    public void setMontant(BigDecimal montant) { this.montant = montant; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public LocalDateTime getDateTransaction() { return dateTransaction; }
    public void setDateTransaction(LocalDateTime dateTransaction) { this.dateTransaction = dateTransaction; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getMotifAnnulation() { return motifAnnulation; }
    public void setMotifAnnulation(String motifAnnulation) { this.motifAnnulation = motifAnnulation; }

    public String getRecuUrl() { return recuUrl; }
    public void setRecuUrl(String recuUrl) { this.recuUrl = recuUrl; }

    public String getFacturier() { return facturier; }
    public void setFacturier(String facturier) { this.facturier = facturier; }

    public String getDp() { return dp; }
    public void setDp(String dp) { this.dp = dp; }
}
