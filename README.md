# Projet e-Billing - Architecture Microservices

Application de paiement de factures (SONEDE, STEG, TOPNET) realisee avec Spring Boot et Spring Cloud.

## Architecture

| Service | Port | Role |
| --- | --- | --- |
| discovery-service | 8761 | Annuaire Eureka |
| config-service | 8888 | Configuration centralisee (GitHub) |
| gateway-service | 9090 | Point d'entree unique (Spring Cloud Gateway) |
| customer-service | 8081 | Gestion des clients |
| billing-service | 8082 | Gestion des factures |
| payment-service | 8083 | Paiement des factures |
| inventory-service | 8084 | Catalogue des offres (REST + GraphQL) |

- Communication entre services : OpenFeign + Eureka (REST), et gRPC entre billing et customer (port gRPC 9091)
- Configuration : https://github.com/Nour-Gaaliche/config-repo
- Base de donnees : MySQL (une base par service : customer_db, billing_db, payment_db, inventory_db)

## Technologies

Java 21, Spring Boot 4.2, Spring Cloud (Eureka, Config, Gateway, OpenFeign), Spring for GraphQL, Spring gRPC (Protobuf), Spring Data JPA, MySQL, Lombok, Maven.

## Lancement

1. Demarrer MySQL (XAMPP)
2. Lancer les services dans cet ordre, chacun avec `.\mvnw spring-boot:run` :
   discovery -> config -> customer -> billing -> payment -> inventory -> gateway

## Scenario de test (via la Gateway)

| Action | Requete |
| --- | --- |
| Infos d'un client | GET http://localhost:9090/customers/1 |
| Factures d'un client | GET http://localhost:9090/factures/client/1 |
| Payer une facture | POST http://localhost:9090/paiements  body : {"factureId":1,"mode":"CARTE"} |
| Facture payee | GET http://localhost:9090/factures/1 |
| Facture + client via gRPC | GET http://localhost:9090/factures/1/grpc |
| Catalogue des offres | GET http://localhost:9090/offres |
| Paiements d'un client | GET http://localhost:9090/paiements/client/1 |