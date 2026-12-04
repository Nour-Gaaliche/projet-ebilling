import { HttpInterceptorFn } from '@angular/common/http';
import { from, switchMap } from 'rxjs';
import { keycloak } from './keycloak';

// Rafraichit le jeton si besoin, puis l'ajoute dans l'en-tete Authorization
export const authInterceptor: HttpInterceptorFn = (req, next) =>
  from(keycloak.updateToken(30)).pipe(
    switchMap(() =>
      next(req.clone({ setHeaders: { Authorization: `Bearer ${keycloak.token}` } })),
    ),
  );
