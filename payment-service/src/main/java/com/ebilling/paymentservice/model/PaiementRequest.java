package com.ebilling.paymentservice.model;

import com.ebilling.paymentservice.enums.ModePaiement;

public record PaiementRequest(Long factureId, ModePaiement mode) { }