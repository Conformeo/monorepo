import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, map, catchError, throwError } from 'rxjs';
import { TokenStorage, AuthUser } from './token-storage.service';

type LoginPayload = { username: string; password: string };
type LoginResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;            // en secondes
  user: { id: number; email: string; role: string };
};
type RefreshResponse = { access_token: string; expires_in: number };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private storage = inject(TokenStorage);
  private base = ''; // via proxy: /auth/*

  // --- UI helpers (bandeau “session expirée”) ---
  private _sessionExpired = signal(false);
  sessionExpired = () => this._sessionExpired();
  markSessionExpired() { this._sessionExpired.set(true); }
  clearSessionExpired() { this._sessionExpired.set(false); }

  // --- Auth API ---
  login(payload: LoginPayload): Observable<boolean> {
    return this.http.post<LoginResponse>(`${this.base}/auth/login`, payload).pipe(
      tap(res => this.setSession(res)),
      map(() => true)
    );
  }

  /** Pour compatibilité si une ancienne page appelle encore setSession(res). */
  setSession(res: LoginResponse) {
    this.storage.save(res.access_token, res.refresh_token, res.expires_in, res.user);
    this.clearSessionExpired();
  }

  logout() {
    // Optionnel : ping serveur /auth/logout si besoin
    // this.http.post(`${this.base}/auth/logout`, {}).subscribe({ complete: () => this.storage.clear() });
    this.storage.clear();
  }

  /** Appel direct de refresh — utilisé par l’interceptor. */
  refresh(): Observable<boolean> {
    const rt = this.storage.refreshToken;
    if (!rt) return throwError(() => new Error('No refresh token'));

    return this.http.post<RefreshResponse>(`${this.base}/auth/refresh`, { refresh_token: rt }).pipe(
      tap(res => this.storage.updateAccess(res.access_token, res.expires_in)),
      map(() => true),
      catchError(() => of(false))
    );
  }

  /** Tente un refresh si l’access est expiré. Renvoie true si session OK. */
  ensureValidAccess(): Observable<boolean> {
    if (!this.isLoggedIn()) return of(false);
    if (!this.storage.isAccessExpired()) return of(true);
    return this.refresh().pipe(catchError(() => of(false)));
  }

  // --- Helpers utilisés ailleurs dans l’app / intercepteur ---
  isLoggedIn(): boolean {
    return !!this.storage.accessToken && !!this.storage.refreshToken && !!this.storage.user;
  }

  user(): AuthUser | null { return this.storage.user ?? null; }

  role(): string | null { return this.storage.user?.role ?? null; }

  getAccessToken(): string | null { return this.storage.accessToken ?? null; }

  getRefreshToken(): string | null { return this.storage.refreshToken ?? null; }
}
