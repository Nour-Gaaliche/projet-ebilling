import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import { FOURNISSEURS, Fournisseur, Offre } from '../core/models';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-offres',
  imports: [DecimalPipe, Icon],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Catalogue des offres</h1>
        <p class="page-sub">Tarifs des prestations de chaque fournisseur</p>
      </div>
      <span class="tech"><app-icon name="box" [size]="14" /> Chargé via GraphQL</span>
    </div>

    <div class="search" style="margin-bottom:20px">
      <app-icon name="search" [size]="16" />
      <input class="input" placeholder="Rechercher une offre…" [value]="search()" (input)="search.set($any($event.target).value)" />
    </div>

    <div class="grid grid-3">
      @for (g of groupes(); track g.code) {
        <div class="card">
          <div class="group-head" [style.background]="g.color + '12'">
            <span class="provider-icon" [style.background]="g.color" style="color:white"><app-icon [name]="g.icon" /></span>
            <div>
              <div class="strong">{{ g.code }}</div>
              <div class="muted small">{{ g.service }} · {{ g.offres.length }} offre(s)</div>
            </div>
          </div>
          <div class="card-body">
            @for (o of g.offres; track o.id) {
              <div class="offer">
                <div>
                  <div class="strong">{{ o.libelle }}</div>
                  <div class="mono muted small">{{ o.code }}</div>
                </div>
                <div class="price">
                  {{ o.prixUnitaire | number: '1.3-3' }} DT
                  <span>/ {{ o.unite }}</span>
                </div>
              </div>
            } @empty {
              <div class="empty small">Aucune offre</div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .group-head { display: flex; align-items: center; gap: 12px; padding: 18px 20px; border-radius: var(--radius) var(--radius) 0 0; }
    .offer { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f1f5f9; gap: 12px; }
    .offer:last-child { border-bottom: none; }
    .price { font-weight: 700; text-align: right; white-space: nowrap; }
    .price span { display: block; font-size: 12px; font-weight: 500; color: var(--muted); }
  `,
})
export class Offres implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  offres = signal<Offre[]>([]);
  search = signal('');

  groupes = computed(() => {
    const q = this.search().trim().toLowerCase();
    return (Object.keys(FOURNISSEURS) as Fournisseur[]).map((code) => ({
      code,
      ...FOURNISSEURS[code],
      offres: this.offres()
        .filter((o) => o.fournisseur === code)
        .filter((o) => !q || o.libelle.toLowerCase().includes(q) || o.code.toLowerCase().includes(q)),
    }));
  });

  ngOnInit() {
    this.api.offres().subscribe({
      next: (o) => this.offres.set(o),
      error: (e) => this.toast.error('Catalogue indisponible', `Erreur ${e.status} (GraphQL)`),
    });
  }
}
