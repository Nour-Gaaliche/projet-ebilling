package com.ebilling.billingservice.entities;

import com.ebilling.billingservice.enums.Fournisseur;
import com.ebilling.billingservice.enums.StatutFacture;
import com.ebilling.billingservice.model.Customer;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Facture {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String numero;
    @Enumerated(EnumType.STRING)
    private Fournisseur fournisseur;
    private double montant;
    private LocalDate dateEmission;
    private LocalDate dateEcheance;
    private LocalDate datePaiement;
    @Enumerated(EnumType.STRING)
    private StatutFacture statut;
    private Long customerId;
    @Transient
    private Customer customer;
}