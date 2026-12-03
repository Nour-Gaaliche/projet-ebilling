package com.ebilling.billingservice.web;

import com.ebilling.billingservice.clients.CustomerRestClient;
import com.ebilling.billingservice.entities.Facture;
import com.ebilling.billingservice.enums.StatutFacture;
import com.ebilling.billingservice.repositories.FactureRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/factures")
public class FactureController {
    private final FactureRepository repo;
    private final CustomerRestClient customerClient;

    public FactureController(FactureRepository repo, CustomerRestClient customerClient) {
        this.repo = repo;
        this.customerClient = customerClient;
    }

    @GetMapping
    public List<Facture> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public Facture byId(@PathVariable Long id) {
        Facture f = repo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture introuvable : " + id));
        f.setCustomer(customerClient.findById(f.getCustomerId()));
        return f;
    }

    @GetMapping("/client/{customerId}")
    public List<Facture> byCustomer(@PathVariable Long customerId) {
        return repo.findByCustomerId(customerId);
    }

    @PostMapping
    public Facture create(@RequestBody Facture f) {
        f.setStatut(StatutFacture.IMPAYEE);
        return repo.save(f);
    }

    @PutMapping("/{id}/payer")
    public Facture payer(@PathVariable Long id) {
        Facture f = repo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture introuvable : " + id));
        if (f.getStatut() == StatutFacture.PAYEE)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Facture deja payee");
        f.setStatut(StatutFacture.PAYEE);
        f.setDatePaiement(LocalDate.now());
        return repo.save(f);
    }
}