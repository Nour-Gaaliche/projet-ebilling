import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { FOURNISSEURS, Facture, MODES, ModePaiement, Paiement } from '../core/models';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-paiements',
  imports: [DecimalPipe, DatePipe, Icon],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Paiements</h1>
        <p class="page-sub">Historique de tous les paiements confirmés</p>
      </div>
      <span class="tech"><app-icon name="zap" [size]="14" /> Confirmation via Kafka</span>
    </div>

    <div class="grid grid-4">
      <div class="card kpi">
        <div class="kpi-top">Total encaissé <span class="kpi-icon" style="background:#dcfce7;color:#16a34a"><app-icon name="wallet" /></span></div>
        <div class="kpi-value">{{ total() | number: '1.3-3' }}<small>DT</small></div>
        <div class="kpi-foot">{{ paiements().length }} paiement(s)</div>
      </div>
      @for (m of parMode(); track m.code) {
        <div class="card kpi">
          <div class="kpi-top">{{ m.label }} <span class="kpi-icon" style="background:#eff4ff;color:#2563eb"><app-icon [name]="m.icon" /></span></div>
          <div class="kpi-value">{{ m.montant | number: '1.3-3' }}<small>DT</small></div>
          <div class="kpi-foot">{{ m.nb }} paiement(s)</div>
        </div>
      }
    </div>

    <div class="card" style="margin-top:18px">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Référence</th><th>Facture</th><th>Mode</th><th>Date</th><th class="num">Montant</th><th>Statut</th></tr>
          </thead>
          <tbody>
            @for (p of tries(); track p.id) {
              <tr>
                <td class="mono strong">{{ p.reference }}</td>
                <td>
                  @if (facture(p.factureId); as f) {
                    <div class="strong">{{ f.numero }}</div>
                    <div class="small muted">{{ f.fournisseur }} · {{ fournisseurService(f) }}</div>
                  } @else { #{{ p.factureId }} }
                </td>
                <td><span class="mode"><app-icon [name]="modeInfo(p.mode).icon" [size]="16" /> {{ modeInfo(p.mode).label }}</span></td>
                <td>{{ p.datePaiement | date: 'dd/MM/yyyy à HH:mm' }}</td>
                <td class="num strong">{{ p.montant | number: '1.3-3' }} DT</td>
                <td><span class="badge badge-success">Confirmé</span></td>
              </tr>
            } @empty {
              <tr><td colspan="6"><div class="empty"><app-icon name="card" [size]="36" /><div>Aucun paiement pour le moment</div></div></td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: `.mode { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); }`,
})
export class Paiements implements OnInit {
  private api = inject(ApiService);

  paiements = signal<Paiement[]>([]);
  factures = signal<Facture[]>([]);

  total = computed(() => this.paiements().reduce((s, p) => s + p.montant, 0));
  tries = computed(() => [...this.paiements()].sort((a, b) => b.datePaiement.localeCompare(a.datePaiement)));
  parMode = computed(() =>
    (Object.keys(MODES) as ModePaiement[]).map((code) => {
      const list = this.paiements().filter((p) => p.mode === code);
      return { code, ...MODES[code], nb: list.length, montant: list.reduce((s, p) => s + p.montant, 0) };
    }),
  );

  ngOnInit() {
    forkJoin({ p: this.api.paiements(), f: this.api.factures() }).subscribe(({ p, f }) => {
      this.paiements.set(p);
      this.factures.set(f);
    });
  }

  facture(id: number) { return this.factures().find((f) => f.id === id); }
  fournisseurService(f: Facture) { return FOURNISSEURS[f.fournisseur].service; }
  modeInfo(m: ModePaiement) { return MODES[m]; }
}
