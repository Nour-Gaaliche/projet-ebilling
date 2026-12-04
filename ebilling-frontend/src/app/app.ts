import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { keycloak } from './core/keycloak';
import { ToastService } from './core/toast.service';
import { Icon } from './shared/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected toast = inject(ToastService);

  protected readonly nav = [
    { path: '/dashboard', label: 'Tableau de bord', icon: 'dashboard' },
    { path: '/factures', label: 'Factures', icon: 'file' },
    { path: '/paiements', label: 'Paiements', icon: 'card' },
    { path: '/offres', label: 'Offres', icon: 'box' },
    { path: '/clients', label: 'Clients', icon: 'users' },
  ];

  protected readonly user = {
    username: (keycloak.tokenParsed?.['preferred_username'] as string) ?? '',
    name: (keycloak.tokenParsed?.['name'] as string) ?? '',
    email: (keycloak.tokenParsed?.['email'] as string) ?? '',
    roles: (keycloak.tokenParsed?.realm_access?.roles ?? []).filter((r) => r === 'USER' || r === 'ADMIN'),
  };

  protected readonly initials = (this.user.name || this.user.username)
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  logout() {
    keycloak.logout();
  }
}
