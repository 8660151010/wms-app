
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/pages/home/home')
        .then(m => m.Home),
    children: [
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/profile/pages/settings/settings')
            .then(m => m.Settings)
      },
      {
        path: 'loyalty-rewards',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/loyalty/pages/loyalty-rewards/loyalty-rewards')
            .then(m => m.LoyaltyRewards)
      },
      {
        path: 'loyalty-rewards/customers',
        loadComponent: () =>
          import('./features/loyalty/pages/customers/customers')
            .then(m => m.Customers)
      },
      {
        path: 'loyalty-rewards/programs',
        loadComponent: () =>
          import('./features/loyalty/pages/programs/programs')
            .then(m => m.Programs)
      },
      {
        path: '**',
        loadComponent: () =>
          import('./shared/components/not-found/not-found')
            .then(m => m.NotFound)
      }
    ]
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login')
        .then(m => m.Login)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'home/not-found'
  }
];
