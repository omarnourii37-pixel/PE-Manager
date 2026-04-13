package com.khidmati.api.repository;

import com.khidmati.api.entity.Facturier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacturierRepository extends JpaRepository<Facturier, Long> {
}
