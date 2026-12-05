import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { LoginService } from '../services/login.service';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(LoginService).isAuthenticated
    ? true
    : router.createUrlTree(['/login']);
};
