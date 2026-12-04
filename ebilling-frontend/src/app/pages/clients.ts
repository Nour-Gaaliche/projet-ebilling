import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { Customer, Facture } from '../core/models';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-clients',
  imports: [DecimalPipe, Icon],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Clients</h1>
        <p class="page-sub">Abonnés et situation de leurs factures</p>
      </div>
    </div>

    <div class="grid grid-3">
      @for (c of clients(); track c.id) {
        <div class="card client">
          <div class="client-head">
            <div class="avatar">{{ c.nom.slice(0, 2).toUpperCase() }}</div>
            <div>
              <div class="strong" style="font-size:16px">{{ c.nom }}</div>
              <div class="muted small">Client #{{ c.id }}</div>
            </div>
          </div>
          <div class="info"><app-icon name="id" [size]="15" /> {{ c.cin }}</div>
          <div class="info"><app-icon name="phone" [size]="15" /> {{ c.telephone }}</div>
          <div class="info"><app-icon name="mail" [size]="15" /> {{ c.email }}</div>
          <div class="stats">
            <div>
              <div class="muted small">Factures</div>
              <div class="strong">{{ c.nbFactures }}</div>
            </div>
            <div>
              <div class="muted small">Reste à payer</div>
              <div class="strong" [style.color]="c.du > 0 ? 'var(--danger)' : 'var(--success)'">{{ c.du | number: '1.3-3' }} DT</div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .client { padding: 20px; }
    .client-head { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
    .avatar { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; font-weight: 700;
              background: linear-gradient(135deg, #3b82f6, #6366f1); color: white; }
    .info { display: flex; align-items: center; gap: 10px; color: var(--muted); padding: 5px 0; }
    .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border); }
  `,
})
export class Clients implements OnInit {
  private api = inject(ApiService);

  customers = signal<Customer[]>([]);
  factures = signal<Facture[]>([]);

  clients = computed(() =>
    this.customers().map((c) => {
      const list = this.factures().filter((f) => f.customerId === c.id);
      return {
        ...c,
        nbFactures: list.length,
        du: list.filter((f) => f.statut === 'IMPAYEE').reduce((s, f) => s + f.montant, 0),
      };
    }),
  );

  ngOnInit() {
    forkJoin({ c: this.api.customers(), f: this.api.factures() }).subscribe(({ c, f }) => {
      this.customers.set(c);
      this.factures.set(f);
    });
  }
}
