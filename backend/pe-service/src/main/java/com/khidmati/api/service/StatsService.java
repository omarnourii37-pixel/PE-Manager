package com.khidmati.api.service;

import com.khidmati.api.repository.InvoiceRepository;
import com.khidmati.api.repository.PERepository;
import com.khidmati.api.repository.TransactionRepository;
import com.khidmati.api.entity.Transaction;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class StatsService {

    @Autowired
    private PERepository peRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    public Map<String, Object> getGlobalStats() {
        long totalPE = peRepository.count();
        long pendingValidation = peRepository.countByStatut("VALIDATION");
        long validatedPE = peRepository.countByStatutIn(Arrays.asList("ACTIVATION", "INSTALLATION_SI"));
        long rejectedPE = peRepository.countByStatut("REJETE");

        BigDecimal totalProvisions = transactionRepository.sumMontantByType("DEPOT");
        if (totalProvisions == null) totalProvisions = BigDecimal.ZERO;

        List<Transaction> allTransactions = transactionRepository.findAll();

        // 1. Time Series
        List<Object[]> timeSeriesData = transactionRepository.sumMontantByDate();
        List<Map<String, Object>> chartData = timeSeriesData.stream()
                .map(obj -> {
                    String dateStr = obj[0] != null ? obj[0].toString() : "Unknown";
                    BigDecimal amount = (BigDecimal) obj[1];
                    return Map.of("date", (Object) dateStr, "amount", (Object) amount);
                })
                .sorted(Comparator.comparing(m -> (String) m.get("date")))
                .collect(Collectors.toList());

        // 2. DP Distribution
        List<Object[]> dpData = peRepository.countByDp();
        List<Map<String, Object>> dpChartData = dpData.stream()
                .map(obj -> Map.of("name", obj[0], "value", obj[1]))
                .collect(Collectors.toList());

        // 3. Facturier Volume
        List<Object[]> factData = transactionRepository.sumMontantByFacturier();
        List<Map<String, Object>> factChartData = factData.stream()
                .map(obj -> Map.of("name", obj[0], "value", obj[1]))
                .collect(Collectors.toList());

        Map<String, Object> results = new HashMap<>();
        results.put("totalPE", totalPE);
        results.put("pendingValidation", pendingValidation);
        results.put("validatedPE", validatedPE);
        results.put("rejectedPE", rejectedPE);
        results.put("totalProvisions", totalProvisions);
        results.put("activeUsers", 14); // Mock data retained from old implementation
        results.put("transactions", allTransactions);
        results.put("chartData", chartData);
        results.put("dpChart", dpChartData);
        results.put("factChart", factChartData);
        results.put("invoices", invoiceRepository.findAll());

        return results;
    }
}
