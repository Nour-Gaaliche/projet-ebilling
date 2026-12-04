# Projet e-Billing - Architecture Microservices

Application de paiement de factures (SONEDE, STEG, TOPNET) realisee avec Spring Boot, Spring Cloud et Angular.

## Architecture

| Composant | Port | Role |
| --- | --- | --- |
| ebilling-frontend | 4200 | Interface web Angular (connexion Keycloak) |
| gateway-service | 9090 | Point d'entree unique, securise par JWT (Spring Cloud Gateway) |
| discovery-service | 8761 | Annuaire Eureka |
| config-service | 8888 | Configuration centralisee (GitHub) |
| customer-service | 8081 (gRPC 9091) | Clients - REST + serveur gRPC |
| billing-service | 8082 | Factures - REST, client gRPC, consommateur Kafka |
| payment-service | 8083 | Paiements - REST, producteur Kafka |
| inventory-service | 8084 | Catalogue des offres - REST + GraphQL |
| keycloak | 8180 | Authentification (OAuth2 / JWT) |
| kafka / kafka-ui | 9092 / 8090 | Broker de messages et interface |
| prometheus / grafana | 9095 / 3000 | Supervision et tableaux de bord |
| mysql | 3307 | Une base par service |

## Communication entre services

- **REST + OpenFeign + Eureka** : billing -> customer, payment -> billing
- **gRPC (Protobuf)** : billing -> customer (`/factures/{id}/grpc`)
- **GraphQL** : catalogue des offres (`/graphql`)
- **Kafka** : payment publie `factures-payees`, billing marque la facture payee
- **Keycloak** : la Gateway refuse toute requete sans jeton JWT valide

## Technologies

Java 21, Spring Boot 4.2, Spring Cloud (Eureka, Config, Gateway, OpenFeign), Spring gRPC, Spring for GraphQL,
Spring Kafka, Spring Security OAuth2, Spring Data JPA, MySQL, Keycloak, Kafka, Prometheus, Grafana,
Angular 22, Docker, Docker Compose.

## Lancement (Docker)

```powershell
.\build-all.ps1                 # construit les jars des 7 services
docker compose up -d --build    # lance les 14 conteneurs
```

Puis ouvrir http://localhost:4200 (utilisateur `nour`, mot de passe `1234`).

## Liens utiles

- Eureka : http://localhost:8761
- Kafka UI : http://localhost:8090
- Keycloak : http://localhost:8180 (admin / admin)
- Prometheus : http://localhost:9095/targets
- Grafana : http://localhost:3000 (admin / admin)
- Configuration : https://github.com/Nour-Gaaliche/config-repo