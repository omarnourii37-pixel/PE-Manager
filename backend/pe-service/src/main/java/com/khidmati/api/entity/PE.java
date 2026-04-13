package com.khidmati.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "pe")
public class PE {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Fields for Demande d'Agrément
    private String nomPrenom;
    private String adresse;
    private String coordonneesGps;
    private String photoLocalUrl;
    private Double superficie;
    private String telephone;

    // Validation phase fields
    private String numDomiciliation;
    private String motifRejet;
    private String dp; // Direction Provinciale

    private String statut; // e.g. INSCRIPTION, VALIDATION, PAIEMENT_CAUTION, INSTALLATION_SI, ACTIVATION, RESILIATION

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNomPrenom() { return nomPrenom; }
    public void setNomPrenom(String nomPrenom) { this.nomPrenom = nomPrenom; }

    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }

    public String getCoordonneesGps() { return coordonneesGps; }
    public void setCoordonneesGps(String coordonneesGps) { this.coordonneesGps = coordonneesGps; }

    public String getPhotoLocalUrl() { return photoLocalUrl; }
    public void setPhotoLocalUrl(String photoLocalUrl) { this.photoLocalUrl = photoLocalUrl; }

    public Double getSuperficie() { return superficie; }
    public void setSuperficie(Double superficie) { this.superficie = superficie; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getNumDomiciliation() { return numDomiciliation; }
    public void setNumDomiciliation(String numDomiciliation) { this.numDomiciliation = numDomiciliation; }

    public String getMotifRejet() { return motifRejet; }
    public void setMotifRejet(String motifRejet) { this.motifRejet = motifRejet; }

    public String getDp() { return dp; }
    public void setDp(String dp) { this.dp = dp; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
}
