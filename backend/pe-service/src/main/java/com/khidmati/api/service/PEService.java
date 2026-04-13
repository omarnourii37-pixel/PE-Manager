package com.khidmati.api.service;

import com.khidmati.api.entity.Notification;
import com.khidmati.api.entity.AuditLog;
import com.khidmati.api.entity.PE;
import com.khidmati.api.repository.NotificationRepository;
import com.khidmati.api.repository.AuditLogRepository;
import com.khidmati.api.repository.PERepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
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

    public PE getPEById(Long id) {
        return peRepository.findById(id).orElse(null);
    }

    public PE createPE(PE pe) {
        pe.setStatut("INSCRIPTION");
        PE saved = peRepository.save(pe);
        
        notificationRepository.save(new Notification("Nouveau dossier déposé : " + pe.getNomPrenom(), "Agent Clientèle"));
        auditLogRepository.save(new AuditLog("Création du dossier PE #" + saved.getId(), "System"));
        
        return saved;
    }

    public PE updatePEStatus(Long id, String status, String motifRejet) {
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
