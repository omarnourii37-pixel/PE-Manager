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
            userRepository.save(new User("agent@srm.ma", "123456", "AGENT", "Agent Clientele"));
            userRepository.save(new User("si@srm.ma", "123456", "AGENT", "Service Informatique"));
            userRepository.save(new User("daf@srm.ma", "123456", "AGENT", "Direction Finance"));
            userRepository.save(new User("admin@srm.ma", "123456", "ADMIN", "Administrateur Système"));
            userRepository.save(new User("nouri@srm.ma", "123456", "CLIENT", "Nouri Ahmed"));
            PE dummyPe = new PE();
            dummyPe.setNomPrenom("Dummy PE");
            dummyPe.setStatut("INSCRIPTION");
            dummyPe.setSoldeProvision(15000.0);
            peRepository.save(dummyPe);

            Transaction t1 = new Transaction();
            t1.setType("DEPOT");
            t1.setMontant(new BigDecimal("50000.00"));
            t1.setStatut("VERSEMENT");
            t1.setFacturier("agent@srm.ma");
            t1.setPe(dummyPe);
            t1.setDateTransaction(java.time.LocalDateTime.now());
            transactionRepository.save(t1);

            Transaction t2 = new Transaction();
            t2.setType("PAIEMENT");
            t2.setMontant(new BigDecimal("450.00"));
            t2.setFacturier("LYDEC");
            t2.setDp("PE Sidi Moumen");
            t2.setPe(dummyPe);
            t2.setDateTransaction(java.time.LocalDateTime.now());
            transactionRepository.save(t2);

            Transaction t3 = new Transaction();
            t3.setType("PAIEMENT");
            t3.setMontant(new BigDecimal("1200.00"));
            t3.setFacturier("IAM");
            t3.setDp("PE Maarif");
            t3.setPe(dummyPe);
            t3.setDateTransaction(java.time.LocalDateTime.now());
            transactionRepository.save(t3);

            Transaction t4 = new Transaction();
            t4.setType("DEPOT");
            t4.setMontant(new BigDecimal("25000.00"));
            t4.setStatut("EN_ATTENTE");
            t4.setPe(dummyPe);
            t4.setDateTransaction(java.time.LocalDateTime.now().minusDays(1));
            transactionRepository.save(t4);

            Transaction t5 = new Transaction();
            t5.setType("PAIEMENT");
            t5.setMontant(new BigDecimal("350.00"));
            t5.setFacturier("ONEP");
            t5.setStatut("REJETEE");
            t5.setPe(dummyPe);
            t5.setDateTransaction(java.time.LocalDateTime.now().minusHours(5));
            transactionRepository.save(t5);

            // Seed Invoices
            invoiceRepository.save(new Invoice("FACT-2026-001", "PE Sidi Moumen", new BigDecimal("150.00"), "PAYE"));
            invoiceRepository.save(new Invoice("FACT-2026-002", "PE Maarif", new BigDecimal("150.00"), "EN_ATTENTE"));
            
            System.out.println(">>> Base de données réinitialisée (Professional Finance Data Ready)");
        };
    }
}
