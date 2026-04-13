package com.khidmati.api.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "factures")
public class Facture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pe_id", nullable = false)
    private PE pe;

    private BigDecimal montant;
    private String statut; // GENEREE, EN_ATTENTE_SIGNATURE, SIGNEE
    private String mois; // e.g. Avril 2026
    private String fichierSigneUrl;

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PE getPe() { return pe; }
    public void setPe(PE pe) { this.pe = pe; }

    public BigDecimal getMontant() { return montant; }
    public void setMontant(BigDecimal montant) { this.montant = montant; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public String getMois() { return mois; }
    public void setMois(String mois) { this.mois = mois; }

    public String getFichierSigneUrl() { return fichierSigneUrl; }
    public void setFichierSigneUrl(String fichierSigneUrl) { this.fichierSigneUrl = fichierSigneUrl; }
}
