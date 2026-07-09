package com.khidmati.api.controller;

import com.khidmati.api.entity.User;
import com.khidmati.api.entity.Facturier;
import com.khidmati.api.entity.AuditLog;
import com.khidmati.api.repository.UserRepository;
import com.khidmati.api.repository.FacturierRepository;
import com.khidmati.api.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.lang.NonNull;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FacturierRepository facturierRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/users")
    public User createUser(@NonNull @RequestBody User user) {
        return userRepository.save(user);
    }

    @DeleteMapping("/users/{id}")
    public void deleteUser(@NonNull @PathVariable Long id) {
        userRepository.deleteById(id);
    }

    @GetMapping("/facturiers")
    public List<Facturier> getAllFacturiers() {
        return facturierRepository.findAll();
    }

    @PostMapping("/facturiers")
    public Facturier createFacturier(@NonNull @RequestBody Facturier facturier) {
        return facturierRepository.save(facturier);
    }

    @DeleteMapping("/facturiers/{id}")
    public void deleteFacturier(@NonNull @PathVariable Long id) {
        facturierRepository.deleteById(id);
    }

    @GetMapping("/logs")
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAll();
    }
}
