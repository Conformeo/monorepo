import { Routes } from '@angular/router';
import { LoginPage } from './pages/login.page';
import { StockDashboardPage } from './pages/stock-dashboard.page';
import { ForbiddenPage } from './pages/forbidden.page';
import { authGuardMatch, authGuardActivate, roleGuardMatch, roleGuardActivate } from './core/auth/role-guards';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: 'forbidden', component: ForbiddenPage },

  // Accès operator + admin
  {
    path: 'stock',
    component: StockDashboardPage,
    canMatch: [authGuardMatch, roleGuardMatch],
    canActivate: [authGuardActivate, roleGuardActivate],
    data: { roles: ['operator', 'admin'] as const }
  },

  // Exemple admin-only (si tu crées la page)
  // {
  //   path: 'stock/admin',
  //   loadComponent: () => import('./pages/stock-admin.page').then(m => m.StockAdminPage),
  //   canMatch: [authGuardMatch, roleGuardMatch],
  //   canActivate: [authGuardActivate, roleGuardActivate],
  //   data: { roles: ['admin'] as const }
  // },

  { path: '', pathMatch: 'full', redirectTo: 'stock' },
  { path: '**', redirectTo: 'stock' },
];
