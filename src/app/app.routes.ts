
import { Routes } from '@angular/router';
import { authGuard, authMatchGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'main',
    canMatch: [authMatchGuard],
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/main/main')
        .then(m => m.Main)
  },
  {
    path: 'home',
    redirectTo: 'main',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login')
        .then(m => m.Login)
  },
  {
    path: 'auth/callback/:provider',
    loadComponent: () =>
      import('./features/auth/pages/social-auth-callback/social-auth-callback')
        .then(m => m.SocialAuthCallback)
  },
  {
    path: '',
    redirectTo: 'main',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'main'
  }
];
