package com.ebilling.inventoryservice.web;

import com.ebilling.inventoryservice.entities.Offre;
import com.ebilling.inventoryservice.repositories.OffreRepository;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import java.util.List;

@Controller
public class OffreGraphQLController {
    private final OffreRepository repo;

    public OffreGraphQLController(OffreRepository repo) { this.repo = repo; }

    @QueryMapping
    public List<Offre> offres() { return repo.findAll(); }

    @QueryMapping
    public Offre offreById(@Argument Long id) { return repo.findById(id).orElse(null); }

    @QueryMapping
    public List<Offre> offresParFournisseur(@Argument String fournisseur) {
        return repo.findByFournisseur(fournisseur);
    }

    @MutationMapping
    public Offre ajouterOffre(@Argument String code, @Argument String libelle,
                              @Argument String fournisseur, @Argument String unite,
                              @Argument Double prixUnitaire) {
        return repo.save(Offre.builder().code(code).libelle(libelle).fournisseur(fournisseur)
            .unite(unite).prixUnitaire(prixUnitaire).build());
    }
}