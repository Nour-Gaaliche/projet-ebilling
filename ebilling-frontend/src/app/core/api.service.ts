import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Customer, Facture, ModePaiement, Offre, Paiement } from './models';

/** Toutes les requetes passent par la Gateway (port 9090) avec le jeton Keycloak */
const API = 'http://localhost:9090';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ----- customer-service (REST)
  customers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${API}/customers`);
  }

  // ----- billing-service (REST + gRPC vers customer-service)
  factures(): Observable<Facture[]> {
    return this.http.get<Facture[]>(`${API}/factures`);
  }

  /** Detail d'une facture : billing recupere le client en gRPC */
  factureGrpc(id: number): Observable<Facture> {
    return this.http.get<Facture>(`${API}/factures/${id}/grpc`);
  }

  // ----- payment-service (REST + evenement Kafka)
  paiements(): Observable<Paiement[]> {
    return this.http.get<Paiement[]>(`${API}/paiements`);
  }

  payer(factureId: number, mode: ModePaiement): Observable<Paiement> {
    return this.http.post<Paiement>(`${API}/paiements`, { factureId, mode });
  }

  // ----- inventory-service (GraphQL)
  offres(): Observable<Offre[]> {
    const query = '{ offres { id code libelle fournisseur unite prixUnitaire } }';
    return this.http
      .post<{ data: { offres: Offre[] } }>(`${API}/graphql`, { query })
      .pipe(map((r) => r.data.offres));
  }
}
