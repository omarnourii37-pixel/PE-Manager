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
    private Double soldeProvision;

    // Classification & Affectation
    private String typePE;
    private String statutJuridique;
    
    // Legal & Financial IDs
    private String ice;
    private String rc;
    private String idFiscal;
    private String patente;

    // Technical SI Fields
    private String terminalId;
    private String activationKey;
    private String configProfile;
    private String ipAddress;
    private String installerName;
    private String installationDate;
    private String serialNumber;
    private String contractDate;
    private String activationCode;
    private String provisionRef;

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

    public Double getSoldeProvision() { return soldeProvision; }
    public void setSoldeProvision(Double soldeProvision) { this.soldeProvision = soldeProvision; }

    public String getTypePE() { return typePE; }
    public void setTypePE(String typePE) { this.typePE = typePE; }

    public String getStatutJuridique() { return statutJuridique; }
    public void setStatutJuridique(String statutJuridique) { this.statutJuridique = statutJuridique; }

    public String getIce() { return ice; }
    public void setIce(String ice) { this.ice = ice; }

    public String getRc() { return rc; }
    public void setRc(String rc) { this.rc = rc; }

    public String getIdFiscal() { return idFiscal; }
    public void setIdFiscal(String idFiscal) { this.idFiscal = idFiscal; }

    public String getPatente() { return patente; }
    public void setPatente(String patente) { this.patente = patente; }

    public String getTerminalId() { return terminalId; }
    public void setTerminalId(String terminalId) { this.terminalId = terminalId; }

    public String getActivationKey() { return activationKey; }
    public void setActivationKey(String activationKey) { this.activationKey = activationKey; }

    public String getConfigProfile() { return configProfile; }
    public void setConfigProfile(String configProfile) { this.configProfile = configProfile; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public String getInstallerName() { return installerName; }
    public void setInstallerName(String installerName) { this.installerName = installerName; }

    public String getInstallationDate() { return installationDate; }
    public void setInstallationDate(String installationDate) { this.installationDate = installationDate; }

    public String getSerialNumber() { return serialNumber; }
    public void setSerialNumber(String serialNumber) { this.serialNumber = serialNumber; }

    public String getContractDate() { return contractDate; }
    public void setContractDate(String contractDate) { this.contractDate = contractDate; }

    public String getActivationCode() { return activationCode; }
    public void setActivationCode(String activationCode) { this.activationCode = activationCode; }

    public String getProvisionRef() { return provisionRef; }
    public void setProvisionRef(String provisionRef) { this.provisionRef = provisionRef; }
}
