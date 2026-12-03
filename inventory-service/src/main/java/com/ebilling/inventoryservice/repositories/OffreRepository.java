package com.ebilling.inventoryservice.repositories;

import com.ebilling.inventoryservice.entities.Offre;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OffreRepository extends JpaRepository<Offre, Long> {
    List<Offre> findByFournisseur(String fournisseur);
}