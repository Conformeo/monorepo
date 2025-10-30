import { Injectable } from '@angular/core';

export type AuthUser = { id: number; email: string; role: string };

@Injectable({ providedIn: 'root' })
export class TokenStorage {
  private LS_ACCESS = 'auth:access';
  private LS_REFRESH = 'auth:refresh';
  private LS_EXPIRES_AT = 'auth:expires_at'; // ms epoch
  private LS_USER = 'auth:user';

  /** Enregistre l’ensemble de la session */
  save(access: string, refresh: string, expiresInSec: number, user?: AuthUser) {
    const expiresAt = Date.now() + Math.max(0, (expiresInSec ?? 0) - 5) * 1000; // petite marge -5s
    localStorage.setItem(this.LS_ACCESS, access);
    localStorage.setItem(this.LS_REFRESH, refresh);
    localStorage.setItem(this.LS_EXPIRES_AT, String(expiresAt));
    if (user) localStorage.setItem(this.LS_USER, JSON.stringify(user));
  }

  /** Met à jour uniquement l’access token (post /auth/refresh) */
  updateAccess(access: string, expiresInSec: number) {
    const expiresAt = Date.now() + Math.max(0, (expiresInSec ?? 0) - 5) * 1000;
    localStorage.setItem(this.LS_ACCESS, access);
    localStorage.setItem(this.LS_EXPIRES_AT, String(expiresAt));
  }

  clear() {
    localStorage.removeItem(this.LS_ACCESS);
    localStorage.removeItem(this.LS_REFRESH);
    localStorage.removeItem(this.LS_EXPIRES_AT);
    localStorage.removeItem(this.LS_USER);
  }

  // --- Getters ---
  get accessToken(): string | null {
    return localStorage.getItem(this.LS_ACCESS);
  }

  get refreshToken(): string | null {
    return localStorage.getItem(this.LS_REFRESH);
  }

  get user(): AuthUser | null {
    const raw = localStorage.getItem(this.LS_USER);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  get expiresAt(): number | null {
    const raw = localStorage.getItem(this.LS_EXPIRES_AT);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  /** True si pas d’access token ou s’il est expiré. */
  isAccessExpired(): boolean {
    const exp = this.expiresAt;
    if (!this.accessToken || !exp) return true;
    return Date.now() >= exp;
  }
}
