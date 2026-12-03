package com.ebilling.paymentservice.clients;

import com.ebilling.paymentservice.model.Facture;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

@FeignClient(name = "billing-service")
public interface BillingRestClient {
    @GetMapping("/factures/{id}")
    Facture getFacture(@PathVariable("id") Long id);

    @PutMapping("/factures/{id}/payer")
    Facture marquerPayee(@PathVariable("id") Long id);
}