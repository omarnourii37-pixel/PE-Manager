package com.khidmati.api.repository;

import com.khidmati.api.entity.PE;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import java.util.List;

@Repository
public interface PERepository extends JpaRepository<PE, Long> {
    
    long countByStatutIn(List<String> statuts);
    
    long countByStatut(String statut);

    @Query("SELECT p.dp, COUNT(p) FROM PE p WHERE p.dp IS NOT NULL GROUP BY p.dp")
    List<Object[]> countByDp();
}
