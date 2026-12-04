import { bootstrapApplication } from '@angular/platform-browser';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { keycloak } from './app/core/keycloak';

registerLocaleData(localeFr);

// 1. Connexion Keycloak obligatoire, 2. puis demarrage de l'application
keycloak
  .init({ onLoad: 'login-required', pkceMethod: 'S256', checkLoginIframe: false })
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err) => console.error('Erreur Keycloak', err));
