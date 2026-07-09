package com.khidmati.api.controller;

import com.khidmati.api.entity.Transaction;
import com.khidmati.api.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.lang.NonNull;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @GetMapping
    public List<Transaction> getAll() {
        return transactionRepository.findAll();
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Transaction> requestCancellation(@NonNull @PathVariable Long id, @RequestParam String motif) {
        Optional<Transaction> trOpt = transactionRepository.findById(id);
        if (trOpt.isPresent()) {
            Transaction tr = trOpt.get();
            tr.setStatut("ANNULATION_DEMANDEE");
            tr.setMotifAnnulation(motif);
            transactionRepository.save(tr);
            return ResponseEntity.ok(tr);
        }
        return ResponseEntity.notFound().build();
    }
}
