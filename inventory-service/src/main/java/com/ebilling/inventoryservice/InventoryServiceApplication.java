package com.ebilling.inventoryservice;

import com.ebilling.inventoryservice.entities.Offre;
import com.ebilling.inventoryservice.repositories.OffreRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class InventoryServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(InventoryServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner init(OffreRepository repo) {
        return args -> {
            repo.save(Offre.builder().code("SON-EAU").libelle("Eau potable").fournisseur("SONEDE").unite("m3").prixUnitaire(0.850).build());
            repo.save(Offre.builder().code("SON-ASS").libelle("Assainissement").fournisseur("SONEDE").unite("m3").prixUnitaire(0.300).build());
            repo.save(Offre.builder().code("STG-ELEC").libelle("Electricite basse tension").fournisseur("STEG").unite("kWh").prixUnitaire(0.180).build());
            repo.save(Offre.builder().code("STG-GAZ").libelle("Gaz naturel").fournisseur("STEG").unite("m3").prixUnitaire(0.250).build());
            repo.save(Offre.builder().code("TOP-20M").libelle("Forfait Internet 20 Mo").fournisseur("TOPNET").unite("mois").prixUnitaire(39.000).build());
            repo.save(Offre.builder().code("TOP-FIB").libelle("Fibre 100 Mo").fournisseur("TOPNET").unite("mois").prixUnitaire(79.000).build());
        };
    }
}