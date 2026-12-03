package com.ebilling.billingservice.web;

import com.ebilling.billingservice.clients.CustomerRestClient;
import com.ebilling.billingservice.entities.Facture;
import com.ebilling.billingservice.enums.StatutFacture;
import com.ebilling.billingservice.model.Customer;
import com.ebilling.billingservice.repositories.FactureRepository;
import com.ebilling.grpc.customer.CustomerReply;
import com.ebilling.grpc.customer.CustomerRequest;
import com.ebilling.grpc.customer.CustomerServiceGrpc;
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
    private final CustomerServiceGrpc.CustomerServiceBlockingStub customerGrpc;

    public FactureController(FactureRepository repo, CustomerRestClient customerClient,
                             CustomerServiceGrpc.CustomerServiceBlockingStub customerGrpc) {
        this.repo = repo;
        this.customerClient = customerClient;
        this.customerGrpc = customerGrpc;
    }

    @GetMapping
    public List<Facture> all() { return repo.findAll(); }

    // Une facture + son client via REST (OpenFeign)
    @GetMapping("/{id}")
    public Facture byId(@PathVariable Long id) {
        Facture f = find(id);
        f.setCustomer(customerClient.findById(f.getCustomerId()));
        return f;
    }

    // Une facture + son client via gRPC
    @GetMapping("/{id}/grpc")
    public Facture byIdGrpc(@PathVariable Long id) {
        Facture f = find(id);
        CustomerReply r = customerGrpc.getCustomer(
            CustomerRequest.newBuilder().setId(f.getCustomerId()).build());
        Customer c = new Customer();
        c.setId(r.getId());
        c.setNom(r.getNom());
        c.setCin(r.getCin());
        c.setTelephone(r.getTelephone());
        c.setEmail(r.getEmail());
        f.setCustomer(c);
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
        Facture f = find(id);
        if (f.getStatut() == StatutFacture.PAYEE)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Facture deja payee");
        f.setStatut(StatutFacture.PAYEE);
        f.setDatePaiement(LocalDate.now());
        return repo.save(f);
    }

    private Facture find(Long id) {
        return repo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture introuvable : " + id));
    }
}