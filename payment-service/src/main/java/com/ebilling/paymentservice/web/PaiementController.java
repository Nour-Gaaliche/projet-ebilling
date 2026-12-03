package com.ebilling.paymentservice.web;

import com.ebilling.paymentservice.clients.BillingRestClient;
import com.ebilling.paymentservice.entities.Paiement;
import com.ebilling.paymentservice.enums.StatutPaiement;
import com.ebilling.paymentservice.model.Facture;
import com.ebilling.paymentservice.model.PaiementRequest;
import com.ebilling.paymentservice.repositories.PaiementRepository;
import org.springframework.http.HttpStatus;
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

    public PaiementController(PaiementRepository repo, BillingRestClient billingClient) {
        this.repo = repo;
        this.billingClient = billingClient;
    }

    // Payer une facture pour un client
    @PostMapping
    public Paiement payer(@RequestBody PaiementRequest req) {
        // 1. Recuperer la facture
        Facture f = billingClient.getFacture(req.factureId());
        if ("PAYEE".equals(f.getStatut()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Facture deja payee");

        // 2. Demander que la facture soit marquee comme payee
        billingClient.marquerPayee(f.getId());

        // 3. Enregistrer et confirmer le paiement
        Paiement p = Paiement.builder()
            .reference("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
            .factureId(f.getId())
            .customerId(f.getCustomerId())
            .montant(f.getMontant())
            .datePaiement(LocalDateTime.now())
            .mode(req.mode())
            .statut(StatutPaiement.CONFIRME)
            .build();
        return repo.save(p);
    }

    // Demander les paiements des factures
    @GetMapping
    public List<Paiement> all() { return repo.findAll(); }

    // Confirmer un paiement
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