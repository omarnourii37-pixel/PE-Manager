package com.khidmati.api.controller;

import com.khidmati.api.entity.Facture;
import com.khidmati.api.repository.FactureRepository;
import com.khidmati.api.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.lang.NonNull;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/factures")
@CrossOrigin(origins = "*")
public class FactureController {

    @Autowired
    private FactureRepository factureRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public List<Facture> getAll() {
        return factureRepository.findAll();
    }

    @PostMapping("/{id}/upload-signed")
    public ResponseEntity<Facture> uploadSignedFacture(@NonNull @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        Optional<Facture> fOpt = factureRepository.findById(id);
        if (fOpt.isPresent()) {
            Facture facture = fOpt.get();
            String fileName = fileStorageService.storeFile(file);
            facture.setFichierSigneUrl("/uploads/" + fileName);
            facture.setStatut("SIGNEE");
            factureRepository.save(facture);
            return ResponseEntity.ok(facture);
        }
        return ResponseEntity.notFound().build();
    }
}
