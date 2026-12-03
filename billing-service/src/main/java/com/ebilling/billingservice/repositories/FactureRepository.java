package com.ebilling.billingservice.repositories;

import com.ebilling.billingservice.entities.Facture;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FactureRepository extends JpaRepository<Facture, Long> {
    List<Facture> findByCustomerId(Long customerId);
}