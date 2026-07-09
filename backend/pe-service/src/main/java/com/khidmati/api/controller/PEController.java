package com.khidmati.api.controller;

import com.khidmati.api.entity.Document;
import com.khidmati.api.entity.PE;
import com.khidmati.api.repository.DocumentRepository;
import com.khidmati.api.service.FileStorageService;
import com.khidmati.api.service.PEService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import org.springframework.lang.NonNull;

@RestController
@RequestMapping("/api/pe")
@CrossOrigin(origins = "*")
public class PEController {

    @Autowired
    private PEService peService;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private DocumentRepository documentRepository;

    @GetMapping
    public List<PE> getAll() {
        return peService.getAllPEs();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PE> getById(@NonNull @PathVariable Long id) {
        PE pe = peService.getPEById(id);
        return pe != null ? ResponseEntity.ok(pe) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public PE create(@RequestBody PE pe) {
        return peService.createPE(pe);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PE> update(@NonNull @PathVariable Long id, @RequestBody PE pe) {
        PE updated = peService.updatePE(id, pe);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<PE> updateStatus(@NonNull @PathVariable Long id, @RequestParam String status, @RequestParam(required = false) String motifRejet) {
        PE pe = peService.updatePEStatus(id, status, motifRejet);
        return pe != null ? ResponseEntity.ok(pe) : ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/documents")
    public ResponseEntity<Document> uploadDocument(@NonNull @PathVariable Long id, @RequestParam("file") MultipartFile file, @RequestParam("type") String type) {
        PE pe = peService.getPEById(id);
        if (pe == null) {
            return ResponseEntity.notFound().build();
        }

        String fileName = fileStorageService.storeFile(file);

        Document document = new Document();
        document.setPe(pe);
        document.setType(type);
        document.setFichierUrl("/uploads/" + fileName);

        documentRepository.save(document);

        return ResponseEntity.ok(document);
    }

    @GetMapping("/{id}/documents")
    public ResponseEntity<List<Document>> getDocuments(@NonNull @PathVariable Long id) {
        return ResponseEntity.ok(documentRepository.findByPeId(id));
    }
}
