package com.ebilling.billingservice.model;

import lombok.Data;

@Data
public class Customer {
    private Long id;
    private String nom;
    private String cin;
    private String telephone;
    private String email;
}