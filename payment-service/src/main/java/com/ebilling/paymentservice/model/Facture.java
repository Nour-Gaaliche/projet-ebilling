package com.ebilling.paymentservice.model;

import lombok.Data;

@Data
public class Facture {
    private Long id;
    private String numero;
    private String fournisseur;
    private double montant;
    private String statut;
    private Long customerId;
}