package com.ebilling.paymentservice.repositories;

import com.ebilling.paymentservice.entities.Paiement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaiementRepository extends JpaRepository<Paiement, Long> {
    List<Paiement> findByFactureId(Long factureId);
    List<Paiement> findByCustomerId(Long customerId);
}