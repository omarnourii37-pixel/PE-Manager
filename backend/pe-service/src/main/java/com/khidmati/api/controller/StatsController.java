package com.khidmati.api.controller;

import com.khidmati.api.repository.PERepository;
import com.khidmati.api.repository.TransactionRepository;
import com.khidmati.api.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import com.khidmati.api.entity.Transaction;
import com.khidmati.api.entity.PE;
import com.khidmati.api.entity.Invoice;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "*")
public class StatsController {

    @Autowired
    private PERepository peRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @GetMapping
    public Map<String, Object> getGlobalStats() {
        long totalPE = peRepository.count();
        long pendingValidation = peRepository.findAll().stream()
                .filter(pe -> "VALIDATION".equals(pe.getStatut()))
                .count();
        
        long validatedPE = peRepository.findAll().stream()
                .filter(pe -> "ACTIVATION".equals(pe.getStatut()) || "INSTALLATION_SI".equals(pe.getStatut()))
                .count();

        long rejectedPE = peRepository.findAll().stream()
                .filter(pe -> "REJETE".equals(pe.getStatut()))
                .count();

        // Sum of all DEPOT transactions
        BigDecimal totalProvisions = transactionRepository.findAll().stream()
                .filter(t -> "DEPOT".equals(t.getType()))
                .map(t -> t.getMontant())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Data for Reporting Tables
        List<Transaction> allTransactions = transactionRepository.findAll();
        List<PE> allPEs = peRepository.findAll();

        // 1. Time Series Data (Transactions per date)
        Map<String, BigDecimal> timeSeries = allTransactions.stream()
            .collect(Collectors.groupingBy(
                t -> t.getDate().toString(),
                Collectors.mapping(Transaction::getMontant, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));
        
        List<Map<String, Object>> chartData = timeSeries.entrySet().stream()
            .map(e -> Map.of("date", e.getKey(), "amount", e.getValue()))
            .sorted(Comparator.comparing(m -> (String) m.get("date")))
            .collect(Collectors.toList());

        // 2. DP Distribution
        Map<String, Long> dpDist = allPEs.stream()
            .filter(pe -> pe.getDp() != null)
            .collect(Collectors.groupingBy(PE::getDp, Collectors.counting()));
        
        List<Map<String, Object>> dpChartData = dpDist.entrySet().stream()
            .map(e -> Map.of("name", e.getKey(), "value", e.getValue()))
            .collect(Collectors.toList());

        // 3. Facturier Volume
        Map<String, BigDecimal> factDist = allTransactions.stream()
            .filter(t -> t.getFacturier() != null)
            .collect(Collectors.groupingBy(
                Transaction::getFacturier,
                Collectors.mapping(Transaction::getMontant, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));
        
        List<Map<String, Object>> factChartData = factDist.entrySet().stream()
            .map(e -> Map.of("name", e.getKey(), "value", e.getValue()))
            .collect(Collectors.toList());

        Map<String, Object> results = new HashMap<>();
        results.put("totalPE", totalPE);
        results.put("pendingValidation", pendingValidation);
        results.put("validatedPE", validatedPE);
        results.put("rejectedPE", rejectedPE);
        results.put("totalProvisions", totalProvisions);
        results.put("activeUsers", 14);
        results.put("transactions", allTransactions);
        results.put("chartData", chartData);
        results.put("dpChart", dpChartData);
        results.put("factChart", factChartData);
        results.put("invoices", invoiceRepository.findAll());

        return results;
    }
}
