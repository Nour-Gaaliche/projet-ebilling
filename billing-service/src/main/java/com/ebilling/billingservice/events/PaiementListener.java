package com.ebilling.billingservice.events;

import com.ebilling.billingservice.enums.StatutFacture;
import com.ebilling.billingservice.repositories.FactureRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Component
public class PaiementListener {
    private static final Logger log = LoggerFactory.getLogger(PaiementListener.class);
    private final FactureRepository repo;

    public PaiementListener(FactureRepository repo) { this.repo = repo; }

    @KafkaListener(topics = "factures-payees", groupId = "billing-service")
    public void onFacturePayee(String factureId) {
        log.info(">>> Kafka : evenement recu, facture {} payee", factureId);
        repo.findById(Long.valueOf(factureId)).ifPresent(f -> {
            if (f.getStatut() != StatutFacture.PAYEE) {
                f.setStatut(StatutFacture.PAYEE);
                f.setDatePaiement(LocalDate.now());
                repo.save(f);
            }
        });
    }
}