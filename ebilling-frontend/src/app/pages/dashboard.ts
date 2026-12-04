import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { Customer, FOURNISSEURS, Facture, Fournisseur, MODES, Paiement, joursRestants } from '../core/models';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe, DatePipe, RouterLink, Icon],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Tableau de bord</h1>
        <p class="page-sub">Vue d'ensemble de vos factures et paiements</p>
      </div>
      <button class="btn btn-outline" (click)="load()"><app-icon name="refresh" [size]="16" /> Actualiser</button>
    </div>

    <!-- KPI -->
    <div class="grid grid-4">
      <div class="card kpi">
        <div class="kpi-top">Reste à payer <span class="kpi-icon" style="background:#fee2e2;color:#dc2626"><app-icon name="alert" /></span></div>
        <div class="kpi-value">{{ resteAPayer() | number: '1.3-3' }}<small>DT</small></div>
        <div class="kpi-foot">{{ impayees().length }} facture(s) impayée(s)</div>
      </div>
      <div class="card kpi">
        <div class="kpi-top">Montant payé <span class="kpi-icon" style="background:#dcfce7;color:#16a34a"><app-icon name="check" /></span></div>
        <div class="kpi-value">{{ montantPaye() | number: '1.3-3' }}<small>DT</small></div>
        <div class="kpi-foot">{{ payees().length }} facture(s) réglée(s)</div>
      </div>
      <div class="card kpi">
        <div class="kpi-top">Taux de paiement <span class="kpi-icon" style="background:#eff4ff;color:#2563eb"><app-icon name="trend" /></span></div>
        <div class="kpi-value">{{ taux() | number: '1.0-0' }}<small>%</small></div>
        <div class="progress"><div [style.width.%]="taux()"></div></div>
      </div>
      <div class="card kpi">
        <div class="kpi-top">Paiements <span class="kpi-icon" style="background:#f3e8ff;color:#7c3aed"><app-icon name="card" /></span></div>
        <div class="kpi-value">{{ paiements().length }}</div>
        <div class="kpi-foot">{{ customers().length }} client(s) enregistré(s)</div>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:18px">
      <!-- Repartition par fournisseur -->
      <div class="card">
        <div class="card-header"><div class="card-title">Montants par fournisseur</div></div>
        <div class="card-body">
          @for (p of parFournisseur(); track p.code) {
            <div class="bar-row">
              <div class="provider">
                <span class="provider-icon" [style.background]="p.color + '1a'" [style.color]="p.color"><app-icon [name]="p.icon" /></span>
                <div>
                  <div class="strong">{{ p.code }}</div>
                  <div class="muted small">{{ p.service }}</div>
                </div>
              </div>
              <div class="bar-track">
                <div class="bar-paid" [style.width.%]="(p.paye / maxFournisseur()) * 100"></div>
                <div class="bar-due" [style.width.%]="(p.du / maxFournisseur()) * 100"></div>
              </div>
              <div class="num strong" style="min-width:90px">{{ p.paye + p.du | number: '1.3-3' }} DT</div>
            </div>
          }
          <div class="legend">
            <span><i style="background:#16a34a"></i> Payé</span>
            <span><i style="background:#fca5a5"></i> À payer</span>
          </div>
        </div>
      </div>

      <!-- Prochaines echeances -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Prochaines échéances</div>
          <a routerLink="/factures" class="link">Voir tout →</a>
        </div>
        <div class="card-body">
          @for (f of prochaines(); track f.id) {
            <div class="due-row">
              <div class="provider">
                <span class="provider-icon" [style.background]="fournisseur(f.fournisseur).color + '1a'" [style.color]="fournisseur(f.fournisseur).color">
                  <app-icon [name]="fournisseur(f.fournisseur).icon" />
                </span>
                <div>
                  <div class="strong">{{ f.numero }}</div>
                  <div class="muted small">Échéance {{ f.dateEcheance | date: 'dd MMM yyyy' }}</div>
                </div>
              </div>
              <div style="text-align:right">
                <div class="strong">{{ f.montant | number: '1.3-3' }} DT</div>
                @if (jours(f) < 0) {
                  <span class="badge badge-danger">En retard</span>
                } @else if (jours(f) <= 7) {
                  <span class="badge badge-warning">Dans {{ jours(f) }} j</span>
                } @else {
                  <span class="badge badge-neutral">Dans {{ jours(f) }} j</span>
                }
              </div>
            </div>
          } @empty {
            <div class="empty"><app-icon name="check" [size]="32" /><div>Aucune facture en attente 🎉</div></div>
          }
        </div>
      </div>
    </div>

    <!-- Derniers paiements -->
    <div class="card" style="margin-top:18px">
      <div class="card-header">
        <div class="card-title">Derniers paiements</div>
        <a routerLink="/paiements" class="link">Historique →</a>
      </div>
      <div class="table-wrap" style="margin-top:14px">
        <table class="table">
          <thead><tr><th>Référence</th><th>Facture</th><th>Mode</th><th>Date</th><th class="num">Montant</th><th>Statut</th></tr></thead>
          <tbody>
            @for (p of derniersPaiements(); track p.id) {
              <tr>
                <td class="mono strong">{{ p.reference }}</td>
                <td>{{ numeroFacture(p.factureId) }}</td>
                <td><span class="muted">{{ mode(p).label }}</span></td>
                <td>{{ p.datePaiement | date: 'dd/MM/yyyy HH:mm' }}</td>
                <td class="num strong">{{ p.montant | number: '1.3-3' }} DT</td>
                <td><span class="badge badge-success">Confirmé</span></td>
              </tr>
            } @empty {
              <tr><td colspan="6"><div class="empty">Aucun paiement pour le moment</div></td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `
    .progress { height: 8px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
    .progress div { height: 100%; background: linear-gradient(90deg, #2563eb, #6366f1); border-radius: 999px; transition: width .4s; }
    .bar-row { display: grid; grid-template-columns: 170px 1fr auto; align-items: center; gap: 16px; padding: 10px 0; }
    .bar-track { display: flex; height: 12px; border-radius: 999px; background: #f1f5f9; overflow: hidden; }
    .bar-paid { background: #16a34a; transition: width .4s; }
    .bar-due { background: #fca5a5; transition: width .4s; }
    .legend { display: flex; gap: 18px; margin-top: 12px; font-size: 12px; color: var(--muted); }
    .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
    .due-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
    .due-row:last-child { border-bottom: none; }
    .due-row .badge { margin-top: 4px; }
    .link { color: var(--primary); text-decoration: none; font-weight: 600; font-size: 13px; }
  `,
})
export class Dashboard implements OnInit {
  private api = inject(ApiService);

  factures = signal<Facture[]>([]);
  paiements = signal<Paiement[]>([]);
  customers = signal<Customer[]>([]);

  impayees = computed(() => this.factures().filter((f) => f.statut === 'IMPAYEE'));
  payees = computed(() => this.factures().filter((f) => f.statut === 'PAYEE'));
  resteAPayer = computed(() => this.impayees().reduce((s, f) => s + f.montant, 0));
  montantPaye = computed(() => this.payees().reduce((s, f) => s + f.montant, 0));
  taux = computed(() => {
    const total = this.resteAPayer() + this.montantPaye();
    return total ? (this.montantPaye() / total) * 100 : 0;
  });

  parFournisseur = computed(() =>
    (Object.keys(FOURNISSEURS) as Fournisseur[]).map((code) => {
      const list = this.factures().filter((f) => f.fournisseur === code);
      return {
        code,
        ...FOURNISSEURS[code],
        paye: list.filter((f) => f.statut === 'PAYEE').reduce((s, f) => s + f.montant, 0),
        du: list.filter((f) => f.statut === 'IMPAYEE').reduce((s, f) => s + f.montant, 0),
      };
    }),
  );
  maxFournisseur = computed(() => Math.max(1, ...this.parFournisseur().map((p) => p.paye + p.du)));

  prochaines = computed(() =>
    [...this.impayees()].sort((a, b) => a.dateEcheance.localeCompare(b.dateEcheance)).slice(0, 4),
  );
  derniersPaiements = computed(() =>
    [...this.paiements()].sort((a, b) => b.datePaiement.localeCompare(a.datePaiement)).slice(0, 5),
  );

  ngOnInit() {
    this.load();
  }

  load() {
    forkJoin({ f: this.api.factures(), p: this.api.paiements(), c: this.api.customers() }).subscribe(({ f, p, c }) => {
      this.factures.set(f);
      this.paiements.set(p);
      this.customers.set(c);
    });
  }

  fournisseur(code: Fournisseur) { return FOURNISSEURS[code]; }
  mode(p: Paiement) { return MODES[p.mode]; }
  jours(f: Facture) { return joursRestants(f.dateEcheance); }
  numeroFacture(id: number) { return this.factures().find((f) => f.id === id)?.numero ?? '#' + id; }
}
