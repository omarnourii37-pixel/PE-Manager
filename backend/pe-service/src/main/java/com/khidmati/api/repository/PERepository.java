package com.khidmati.api.repository;

import com.khidmati.api.entity.PE;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PERepository extends JpaRepository<PE, Long> {
}
