import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', title: 'Tableau de bord · e-Billing', loadComponent: () => import('./pages/dashboard').then((m) => m.Dashboard) },
  { path: 'factures', title: 'Factures · e-Billing', loadComponent: () => import('./pages/factures').then((m) => m.Factures) },
  { path: 'paiements', title: 'Paiements · e-Billing', loadComponent: () => import('./pages/paiements').then((m) => m.Paiements) },
  { path: 'offres', title: 'Offres · e-Billing', loadComponent: () => import('./pages/offres').then((m) => m.Offres) },
  { path: 'clients', title: 'Clients · e-Billing', loadComponent: () => import('./pages/clients').then((m) => m.Clients) },
  { path: '**', redirectTo: 'dashboard' },
];
