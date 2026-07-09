package com.khidmati.api.repository;

import com.khidmati.api.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByPeId(Long peId);

    @Query("SELECT SUM(t.montant) FROM Transaction t WHERE t.type = :type")
    java.math.BigDecimal sumMontantByType(@Param("type") String type);

    @Query("SELECT FUNCTION('DATE', t.dateTransaction), SUM(t.montant) FROM Transaction t GROUP BY FUNCTION('DATE', t.dateTransaction)")
    List<Object[]> sumMontantByDate();

    @Query("SELECT t.facturier, SUM(t.montant) FROM Transaction t WHERE t.facturier IS NOT NULL GROUP BY t.facturier")
    List<Object[]> sumMontantByFacturier();
}
