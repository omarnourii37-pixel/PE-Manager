package com.khidmati.api.config;

import com.khidmati.api.entity.User;
import com.khidmati.api.entity.PE;
import com.khidmati.api.entity.Transaction;
import com.khidmati.api.entity.Invoice;
import com.khidmati.api.repository.UserRepository;
import com.khidmati.api.repository.PERepository;
import com.khidmati.api.repository.TransactionRepository;
import com.khidmati.api.repository.InvoiceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;

@Configuration
public class DatabaseSeeder {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, PERepository peRepository, 
                                 TransactionRepository transactionRepository, InvoiceRepository invoiceRepository) {
        return args -> {
            // Wipe and re-seed to ensure clean state
            userRepository.deleteAll();
            userRepository.save(new User("agent@srm.ma", "123456", "Agent Clientèle"));
            userRepository.save(new User("si@srm.ma", "123456", "Responsable SI"));
            userRepository.save(new User("daf@srm.ma", "123456", "Agent Financier"));
            
            transactionRepository.save(new Transaction("DEPOT", new BigDecimal("50000.00"), "VERSEMENT", "agent@srm.ma"));
            transactionRepository.save(new Transaction("PAIEMENT", new BigDecimal("450.00"), "LYDEC", "PE Sidi Moumen"));
            transactionRepository.save(new Transaction("PAIEMENT", new BigDecimal("1200.00"), "IAM", "PE Maarif"));

            // Seed Invoices
            invoiceRepository.save(new Invoice("FACT-2026-001", "PE Sidi Moumen", new BigDecimal("150.00"), "PAYE"));
            invoiceRepository.save(new Invoice("FACT-2026-002", "PE Maarif", new BigDecimal("150.00"), "EN_ATTENTE"));
            
            System.out.println(">>> Base de données réinitialisée (Professional Finance Data Ready)");
        };
    }
}
