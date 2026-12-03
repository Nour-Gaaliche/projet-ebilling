package com.ebilling.billingservice;

import com.ebilling.billingservice.entities.Facture;
import com.ebilling.billingservice.enums.Fournisseur;
import com.ebilling.billingservice.enums.StatutFacture;
import com.ebilling.billingservice.repositories.FactureRepository;
import com.ebilling.grpc.customer.CustomerServiceGrpc;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;
import org.springframework.grpc.client.ImportGrpcClients;
import java.time.LocalDate;

@SpringBootApplication
@EnableFeignClients
@ImportGrpcClients(target = "customer", types = CustomerServiceGrpc.CustomerServiceBlockingStub.class)
public class BillingServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(BillingServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner init(FactureRepository repo) {
        return args -> {
            repo.save(Facture.builder().numero("SON-2026-001").fournisseur(Fournisseur.SONEDE)
                .montant(45.300).dateEmission(LocalDate.now()).dateEcheance(LocalDate.now().plusDays(30))
                .statut(StatutFacture.IMPAYEE).customerId(1L).build());
            repo.save(Facture.builder().numero("STG-2026-001").fournisseur(Fournisseur.STEG)
                .montant(120.750).dateEmission(LocalDate.now()).dateEcheance(LocalDate.now().plusDays(30))
                .statut(StatutFacture.IMPAYEE).customerId(1L).build());
            repo.save(Facture.builder().numero("TOP-2026-001").fournisseur(Fournisseur.TOPNET)
                .montant(59.000).dateEmission(LocalDate.now()).dateEcheance(LocalDate.now().plusDays(15))
                .statut(StatutFacture.IMPAYEE).customerId(2L).build());
        };
    }
}