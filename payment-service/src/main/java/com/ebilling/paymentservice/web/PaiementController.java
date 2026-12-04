package com.ebilling.paymentservice.web;

import com.ebilling.paymentservice.clients.BillingRestClient;
import com.ebilling.paymentservice.entities.Paiement;
import com.ebilling.paymentservice.enums.StatutPaiement;
import com.ebilling.paymentservice.model.Facture;
import com.ebilling.paymentservice.model.PaiementRequest;
import com.ebilling.paymentservice.repositories.PaiementRepository;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/paiements")
public class PaiementController {
    private final PaiementRepository repo;
    private final BillingRestClient billingClient;
    private final KafkaTemplate<String, String> kafkaTemplate;

    public PaiementController(PaiementRepository repo, BillingRestClient billingClient,
                              KafkaTemplate<String, String> kafkaTemplate) {
        this.repo = repo;
        this.billingClient = billingClient;
        this.kafkaTemplate = kafkaTemplate;
    }

    // Payer une facture pour un client
    @PostMapping
    public Paiement payer(@RequestBody PaiementRequest req) {
        // 1. Recuperer la facture (REST via Feign)
        Facture f = billingClient.getFacture(req.factureId());
        if ("PAYEE".equals(f.getStatut()) || !repo.findByFactureId(f.getId()).isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Facture deja payee");

        // 2. Enregistrer et confirmer le paiement
        Paiement p = repo.save(Paiement.builder()
            .reference("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
            .factureId(f.getId())
            .customerId(f.getCustomerId())
            .montant(f.getMontant())
            .datePaiement(LocalDateTime.now())
            .mode(req.mode())
            .statut(StatutPaiement.CONFIRME)
            .build());

        // 3. Publier l'evenement "facture payee" dans Kafka (billing l'ecoute)
        kafkaTemplate.send("factures-payees", p.getReference(), String.valueOf(f.getId()));
        return p;
    }

    @GetMapping
    public List<Paiement> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public Paiement byId(@PathVariable Long id) {
        return repo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Paiement introuvable : " + id));
    }

    @GetMapping("/facture/{factureId}")
    public List<Paiement> byFacture(@PathVariable Long factureId) { return repo.findByFactureId(factureId); }

    @GetMapping("/client/{customerId}")
    public List<Paiement> byCustomer(@PathVariable Long customerId) { return repo.findByCustomerId(customerId); }
}