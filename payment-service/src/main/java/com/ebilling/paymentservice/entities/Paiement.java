package com.ebilling.paymentservice.entities;

import com.ebilling.paymentservice.enums.ModePaiement;
import com.ebilling.paymentservice.enums.StatutPaiement;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Paiement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String reference;
    private Long factureId;
    private Long customerId;
    private double montant;
    private LocalDateTime datePaiement;
    @Enumerated(EnumType.STRING)
    private ModePaiement mode;
    @Enumerated(EnumType.STRING)
    private StatutPaiement statut;
}