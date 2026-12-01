import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthSessionService } from '../services/auth-session';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthSessionService).isAuthenticated
    ? true
    : router.createUrlTree(['/login']);
};

export const authMatchGuard: CanMatchFn = () => {
  const router = inject(Router);
  return inject(AuthSessionService).isAuthenticated || router.createUrlTree(['/login']);
};
