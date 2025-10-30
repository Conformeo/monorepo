import { inject } from '@angular/core';
import {
  CanActivateFn,
  CanMatchFn,
  Route,
  UrlSegment,
  Router,
  ActivatedRouteSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';

// ---------- Helpers ----------
function urlTo(router: Router, path: string): UrlTree {
  return router.createUrlTree([path]);
}

function normalizeRoles(val: unknown): readonly string[] {
  return Array.isArray(val) ? (val as readonly string[]) : [];
}

async function ensureAndCheckAuth(): Promise<boolean> {
  const auth = inject(AuthService);
  if (!auth.isLoggedIn()) return false;
  return await firstValueFrom(auth.ensureValidAccess());
}

function hasRole(allowed: readonly string[]): boolean {
  const auth = inject(AuthService);
  const role = auth.role();
  if (!role) return false;
  return allowed.length === 0 || allowed.includes(role);
}

// ---------- Guards d’auth ----------
export const authGuardMatch: CanMatchFn = async (_route: Route, _segments: UrlSegment[]) => {
  const router = inject(Router);
  const ok = await ensureAndCheckAuth();
  return ok ? true : urlTo(router, '/login');
};

export const authGuardActivate: CanActivateFn = async (_route: ActivatedRouteSnapshot) => {
  const router = inject(Router);
  const ok = await ensureAndCheckAuth();
  return ok ? true : urlTo(router, '/login');
};

// ---------- Guards de rôle ----------
export const roleGuardMatch: CanMatchFn = (route: Route) => {
  const router = inject(Router);
  const allowed = normalizeRoles(route.data?.['roles']);
  if (allowed.length === 0) return true; // pas de restriction
  return hasRole(allowed) ? true : urlTo(router, '/forbidden');
};

export const roleGuardActivate: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const router = inject(Router);
  // ⚠️ Ici on lit directement route.data (et pas route.routeConfig)
  const allowed = normalizeRoles(route.data?.['roles']);
  if (allowed.length === 0) return true;
  return hasRole(allowed) ? true : urlTo(router, '/forbidden');
};
