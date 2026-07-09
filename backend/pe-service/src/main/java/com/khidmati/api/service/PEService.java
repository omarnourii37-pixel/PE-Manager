package com.khidmati.api.service;

import com.khidmati.api.entity.Notification;
import com.khidmati.api.entity.AuditLog;
import com.khidmati.api.entity.PE;
import com.khidmati.api.repository.NotificationRepository;
import com.khidmati.api.repository.AuditLogRepository;
import com.khidmati.api.repository.PERepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.lang.NonNull;
import java.util.List;

@Service
public class PEService {

    @Autowired
    private PERepository peRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    public List<PE> getAllPEs() {
        return peRepository.findAll();
    }

    public PE getPEById(@NonNull Long id) {
        return peRepository.findById(id).orElse(null);
    }

    public PE createPE(PE pe) {
        pe.setStatut("INSCRIPTION");
        PE saved = peRepository.save(pe);
        
        notificationRepository.save(new Notification("Nouveau dossier déposé : " + pe.getNomPrenom(), "Agent Clientèle"));
        auditLogRepository.save(new AuditLog("Création du dossier PE #" + saved.getId(), "System"));
        
        return saved;
    }

    public PE updatePE(@NonNull Long id, PE peDetails) {
        PE pe = getPEById(id);
        if (pe != null) {
            // Update all basic fields
            if (peDetails.getNomPrenom() != null) pe.setNomPrenom(peDetails.getNomPrenom());
            if (peDetails.getAdresse() != null) pe.setAdresse(peDetails.getAdresse());
            if (peDetails.getTelephone() != null) pe.setTelephone(peDetails.getTelephone());
            if (peDetails.getCoordonneesGps() != null) pe.setCoordonneesGps(peDetails.getCoordonneesGps());
            if (peDetails.getSuperficie() != null) pe.setSuperficie(peDetails.getSuperficie());
            if (peDetails.getDp() != null) pe.setDp(peDetails.getDp());
            
            // Update workflow fields
            if (peDetails.getTypePE() != null) pe.setTypePE(peDetails.getTypePE());
            if (peDetails.getStatutJuridique() != null) pe.setStatutJuridique(peDetails.getStatutJuridique());
            if (peDetails.getIce() != null) pe.setIce(peDetails.getIce());
            if (peDetails.getRc() != null) pe.setRc(peDetails.getRc());
            if (peDetails.getIdFiscal() != null) pe.setIdFiscal(peDetails.getIdFiscal());
            if (peDetails.getPatente() != null) pe.setPatente(peDetails.getPatente());
            
            // Update technical SI fields
            if (peDetails.getTerminalId() != null) pe.setTerminalId(peDetails.getTerminalId());
            if (peDetails.getActivationKey() != null) pe.setActivationKey(peDetails.getActivationKey());
            if (peDetails.getConfigProfile() != null) pe.setConfigProfile(peDetails.getConfigProfile());
            if (peDetails.getIpAddress() != null) pe.setIpAddress(peDetails.getIpAddress());
            if (peDetails.getInstallerName() != null) pe.setInstallerName(peDetails.getInstallerName());
            if (peDetails.getInstallationDate() != null) pe.setInstallationDate(peDetails.getInstallationDate());
            if (peDetails.getSerialNumber() != null) pe.setSerialNumber(peDetails.getSerialNumber());
            if (peDetails.getContractDate() != null) pe.setContractDate(peDetails.getContractDate());
            if (peDetails.getActivationCode() != null) pe.setActivationCode(peDetails.getActivationCode());
            if (peDetails.getProvisionRef() != null) pe.setProvisionRef(peDetails.getProvisionRef());
            
            if (peDetails.getSoldeProvision() != null) pe.setSoldeProvision(peDetails.getSoldeProvision());

            auditLogRepository.save(new AuditLog("Mise à jour des informations pour le dossier #" + id, "System"));
            return peRepository.save(pe);
        }
        return null;
    }

    public PE updatePEStatus(@NonNull Long id, String status, String motifRejet) {
        PE pe = getPEById(id);
        if (pe != null) {
            String oldStatus = pe.getStatut();
            pe.setStatut(status);
            if (motifRejet != null && !motifRejet.isEmpty()) {
                pe.setMotifRejet(motifRejet);
            }
            PE saved = peRepository.save(pe);
            
            // Notifications logic
            if ("VALIDATION".equals(status)) {
                notificationRepository.save(new Notification("Dossier #" + id + " prêt pour qualification", "Agent Clientèle"));
            } else if ("INSTALLATION_SI".equals(status)) {
                notificationRepository.save(new Notification("Installation SI requise pour le dossier #" + id, "Responsable SI"));
            } else if ("REJETE".equals(status)) {
                 notificationRepository.save(new Notification("Dossier #" + id + " REJETÉ : " + motifRejet, "Bénéficiaire (PE)"));
            }
            
            auditLogRepository.save(new AuditLog("Statut changé de " + oldStatus + " à " + status + " pour le dossier #" + id, "System"));

            return saved;
        }
        return null;
    }
}
