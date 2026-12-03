package com.ebilling.inventoryservice.web;

import com.ebilling.inventoryservice.entities.Offre;
import com.ebilling.inventoryservice.repositories.OffreRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/offres")
public class OffreController {
    private final OffreRepository repo;

    public OffreController(OffreRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Offre> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public Offre byId(@PathVariable Long id) {
        return repo.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable : " + id));
    }

    @GetMapping("/fournisseur/{fournisseur}")
    public List<Offre> byFournisseur(@PathVariable String fournisseur) {
        return repo.findByFournisseur(fournisseur);
    }

    @PostMapping
    public Offre create(@RequestBody Offre o) { return repo.save(o); }
}