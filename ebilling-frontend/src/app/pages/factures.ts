import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import {
  Customer, FOURNISSEURS, Facture, Fournisseur, MODES, ModePaiement, StatutFacture, joursRestants,
} from '../core/models';
import { Icon } from '../shared/icon';

type FiltreStatut = 'TOUTES' | StatutFacture;

@Component({
  selector: 'app-factures',
  imports: [DecimalPipe, DatePipe, Icon],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Factures</h1>
        <p class="page-sub">Consultez et réglez vos factures SONEDE, STEG et TOPNET</p>
      </div>
      <button class="btn btn-outline" (click)="load()"><app-icon name="refresh" [size]="16" /> Actualiser</button>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="search">
          <app-icon name="search" [size]="16" />
          <input class="input" placeholder="Rechercher un numéro, un client…" [value]="search()"
                 (input)="search.set($any($event.target).value)" />
        </div>
        <div class="segmented">
          <button [class.active]="statut() === 'TOUTES'" (click)="statut.set('TOUTES')">Toutes <span class="count">{{ factures().length }}</span></button>
          <button [class.active]="statut() === 'IMPAYEE'" (click)="statut.set('IMPAYEE')">Impayées <span class="count">{{ nbImpayees() }}</span></button>
          <button [class.active]="statut() === 'PAYEE'" (click)="statut.set('PAYEE')">Payées <span class="count">{{ factures().length - nbImpayees() }}</span></button>
        </div>
        <select class="select" [value]="fournisseur()" (change)="fournisseur.set($any($event.target).value)">
          <option value="">Tous les fournisseurs</option>
          @for (f of fournisseurs; track f) { <option [value]="f">{{ f }}</option> }
        </select>
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Facture</th><th>Client</th><th>Émise le</th><th>Échéance</th>
              <th class="num">Montant</th><th>Statut</th><th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            @if (loading()) {
              @for (i of [1, 2, 3]; track i) {
                <tr>@for (j of [1, 2, 3, 4, 5, 6, 7]; track j) { <td><div class="skeleton"></div></td> }</tr>
              }
            } @else {
              @for (f of filtrees(); track f.id) {
                <tr>
                  <td>
                    <div class="provider">
                      <span class="provider-icon" [style.background]="info(f).color + '1a'" [style.color]="info(f).color">
                        <app-icon [name]="info(f).icon" />
                      </span>
                      <div>
                        <div class="strong">{{ f.numero }}</div>
                        <div class="muted small">{{ f.fournisseur }} · {{ info(f).service }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ clientNom(f.customerId) }}</td>
                  <td class="muted">{{ f.dateEmission | date: 'dd/MM/yyyy' }}</td>
                  <td>
                    <div>{{ f.dateEcheance | date: 'dd/MM/yyyy' }}</div>
                    @if (f.statut === 'IMPAYEE') {
                      @if (jours(f) < 0) { <div class="small" style="color:var(--danger)">En retard de {{ -jours(f) }} j</div> }
                      @else { <div class="small muted">Dans {{ jours(f) }} jour(s)</div> }
                    }
                  </td>
                  <td class="num strong">{{ f.montant | number: '1.3-3' }} DT</td>
                  <td>
                    @if (f.statut === 'PAYEE') {
                      <span class="badge badge-success">Payée</span>
                      @if (f.datePaiement) { <div class="small muted" style="margin-top:4px">le {{ f.datePaiement | date: 'dd/MM/yyyy' }}</div> }
                    } @else {
                      <span class="badge badge-danger">Impayée</span>
                    }
                  </td>
                  <td>
                    <div class="actions">
                      <button class="btn btn-ghost btn-sm" (click)="voirDetail(f)" title="Détails"><app-icon name="eye" [size]="16" /></button>
                      @if (f.statut === 'IMPAYEE') {
                        <button class="btn btn-primary btn-sm" (click)="ouvrirPaiement(f)">Payer</button>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7"><div class="empty"><app-icon name="file" [size]="36" /><div>Aucune facture ne correspond à vos filtres</div></div></td></tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- ===== Modal de paiement ===== -->
    @if (aPayer(); as f) {
      <div class="overlay" (click)="fermerPaiement()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div class="modal-title">Payer la facture</div>
            <button class="btn btn-ghost btn-icon" (click)="fermerPaiement()"><app-icon name="x" /></button>
          </div>
          <div class="modal-body">
            <div class="recap">
              <div class="provider">
                <span class="provider-icon" [style.background]="info(f).color + '1a'" [style.color]="info(f).color"><app-icon [name]="info(f).icon" /></span>
                <div>
                  <div class="strong">{{ f.numero }}</div>
                  <div class="muted small">{{ f.fournisseur }} · {{ clientNom(f.customerId) }}</div>
                </div>
              </div>
              <div class="recap-amount">{{ f.montant | number: '1.3-3' }} <span>DT</span></div>
            </div>

            <div class="label">Mode de paiement</div>
            <div class="modes">
              @for (m of modes; track m.code) {
                <button class="mode" [class.selected]="mode() === m.code" (click)="mode.set(m.code)">
                  <app-icon [name]="m.icon" [size]="22" />
                  <span class="strong">{{ m.label }}</span>
                  <span class="muted small">{{ m.description }}</span>
                </button>
              }
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="fermerPaiement()" [disabled]="paying()">Annuler</button>
            <button class="btn btn-primary" (click)="confirmerPaiement(f)" [disabled]="paying()">
              @if (paying()) { <app-icon name="refresh" [size]="16" class="spin" /> Paiement en cours… }
              @else { <app-icon name="check" [size]="16" /> Confirmer {{ f.montant | number: '1.3-3' }} DT }
            </button>
          </div>
        </div>
      </div>
    }

    <!-- ===== Panneau de detail (client recupere en gRPC) ===== -->
    @if (detail(); as d) {
      <div class="overlay right" (click)="detail.set(null)">
        <div class="drawer" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <div class="modal-title">{{ d.numero }}</div>
              <div class="muted small">Détail de la facture</div>
            </div>
            <button class="btn btn-ghost btn-icon" (click)="detail.set(null)"><app-icon name="x" /></button>
          </div>
          <div class="modal-body">
            <div class="section-title">Facture</div>
            <div class="detail-row"><span>Fournisseur</span><span>{{ d.fournisseur }}</span></div>
            <div class="detail-row"><span>Montant</span><span>{{ d.montant | number: '1.3-3' }} DT</span></div>
            <div class="detail-row"><span>Émise le</span><span>{{ d.dateEmission | date: 'dd/MM/yyyy' }}</span></div>
            <div class="detail-row"><span>Échéance</span><span>{{ d.dateEcheance | date: 'dd/MM/yyyy' }}</span></div>
            <div class="detail-row"><span>Statut</span>
              <span>@if (d.statut === 'PAYEE') { <span class="badge badge-success">Payée</span> } @else { <span class="badge badge-danger">Impayée</span> }</span>
            </div>

            <div class="section-title" style="margin-top:24px">
              Client <span class="tech">gRPC</span>
            </div>
            @if (d.customer; as c) {
              <div class="client-card">
                <div class="client-avatar">{{ c.nom.slice(0, 2).toUpperCase() }}</div>
                <div>
                  <div class="strong">{{ c.nom }}</div>
                  <div class="muted small">Client #{{ c.id }}</div>
                </div>
              </div>
              <div class="detail-row"><span><app-icon name="id" [size]="14" /> CIN</span><span>{{ c.cin }}</span></div>
              <div class="detail-row"><span><app-icon name="phone" [size]="14" /> Téléphone</span><span>{{ c.telephone }}</span></div>
              <div class="detail-row"><span><app-icon name="mail" [size]="14" /> E-mail</span><span>{{ c.email }}</span></div>
              <p class="muted small" style="margin-top:16px">
                Ces informations ont été obtenues par billing-service auprès de customer-service via gRPC (Protobuf).
              </p>
            } @else {
              <div class="skeleton" style="margin:12px 0"></div><div class="skeleton" style="width:60%"></div>
            }
          </div>
          @if (d.statut === 'IMPAYEE') {
            <div class="modal-footer">
              <button class="btn btn-primary" (click)="detail.set(null); ouvrirPaiement(d)">Payer cette facture</button>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: `
    .actions { display: flex; justify-content: flex-end; align-items: center; gap: 6px; }
    .recap { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-radius: 12px; background: #f8fafc; border: 1px solid var(--border); }
    .recap-amount { font-size: 24px; font-weight: 700; }
    .recap-amount span { font-size: 14px; color: var(--muted); }
    .label { font-weight: 600; margin: 20px 0 10px; }
    .modes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .mode {
      display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 16px 8px; border-radius: 12px;
      border: 2px solid var(--border); background: white; cursor: pointer; font: inherit; color: var(--text); transition: all .15s;
    }
    .mode app-icon { color: var(--muted); }
    .mode:hover { border-color: #93c5fd; }
    .mode.selected { border-color: var(--primary); background: var(--primary-soft); }
    .mode.selected app-icon { color: var(--primary); }
    .section-title { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin-bottom: 8px; }
    .client-card { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 12px; background: var(--primary-soft); margin-bottom: 8px; }
    .client-avatar { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--primary); color: white; font-weight: 700; }
    .detail-row app-icon { vertical-align: -2px; margin-right: 4px; }
  `,
})
export class Factures implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  readonly fournisseurs = Object.keys(FOURNISSEURS) as Fournisseur[];
  readonly modes = (Object.keys(MODES) as ModePaiement[]).map((code) => ({ code, ...MODES[code] }));

  factures = signal<Facture[]>([]);
  customers = signal<Customer[]>([]);
  loading = signal(true);

  search = signal('');
  statut = signal<FiltreStatut>('TOUTES');
  fournisseur = signal('');

  aPayer = signal<Facture | null>(null);
  mode = signal<ModePaiement>('CARTE');
  paying = signal(false);
  detail = signal<Facture | null>(null);

  nbImpayees = computed(() => this.factures().filter((f) => f.statut === 'IMPAYEE').length);

  filtrees = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.factures()
      .filter((f) => this.statut() === 'TOUTES' || f.statut === this.statut())
      .filter((f) => !this.fournisseur() || f.fournisseur === this.fournisseur())
      .filter((f) => !q || f.numero.toLowerCase().includes(q) || f.fournisseur.toLowerCase().includes(q)
        || this.clientNom(f.customerId).toLowerCase().includes(q))
      .sort((a, b) => (a.statut === b.statut ? a.dateEcheance.localeCompare(b.dateEcheance) : a.statut === 'IMPAYEE' ? -1 : 1));
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    forkJoin({ f: this.api.factures(), c: this.api.customers() }).subscribe({
      next: ({ f, c }) => {
        this.factures.set(f);
        this.customers.set(c);
        this.loading.set(false);
      },
      error: (e) => {
        this.loading.set(false);
        this.toast.error('Chargement impossible', `Erreur ${e.status} en contactant la Gateway`);
      },
    });
  }

  info(f: Facture) { return FOURNISSEURS[f.fournisseur]; }
  jours(f: Facture) { return joursRestants(f.dateEcheance); }
  clientNom(id: number) { return this.customers().find((c) => c.id === id)?.nom ?? 'Client #' + id; }

  ouvrirPaiement(f: Facture) {
    this.mode.set('CARTE');
    this.aPayer.set(f);
  }

  fermerPaiement() {
    if (!this.paying()) this.aPayer.set(null);
  }

  confirmerPaiement(f: Facture) {
    this.paying.set(true);
    this.api.payer(f.id, this.mode()).subscribe({
      next: (p) => {
        this.paying.set(false);
        this.aPayer.set(null);
        this.toast.success('Paiement confirmé', `${p.reference} · ${f.numero} · ${f.montant.toFixed(3)} DT`);
        // billing-service met la facture a jour via Kafka : on recharge apres un court delai
        setTimeout(() => this.load(), 1500);
      },
      error: (e) => {
        this.paying.set(false);
        this.toast.error('Paiement refusé', e.status === 409 || e.status === 500 ? 'Cette facture est peut-être déjà payée.' : `Erreur ${e.status}`);
      },
    });
  }

  voirDetail(f: Facture) {
    this.detail.set({ ...f, customer: null });
    this.api.factureGrpc(f.id).subscribe({
      next: (d) => this.detail.set(d),
      error: (e) => this.toast.error('Détail indisponible', `Erreur ${e.status}`),
    });
  }
}
