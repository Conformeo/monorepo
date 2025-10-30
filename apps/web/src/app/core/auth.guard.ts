import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth/auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // non connecté → login
  if (!auth.isLoggedIn()) {
    router.navigateByUrl('/login');
    return false;
  }

  // tente un refresh si besoin
  const ok = await firstValueFrom(auth.ensureValidAccess());
  if (ok) return true;

  // session invalide → purge + login
  auth.logout();
  router.navigateByUrl('/login');
  return false;
};
