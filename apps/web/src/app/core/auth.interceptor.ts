// src/app/core/auth/auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, of, switchMap, catchError } from 'rxjs';
import { AuthService } from './auth/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isApi(url: string) {
    // adapte si tu proxifies /api → FastAPI
    return url.startsWith('/api') || url.startsWith('/auth');
  }

  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isApi(req.url)) return next.handle(req);

    const attach = (token: string | null) =>
      token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

    const run = (request: HttpRequest<any>) =>
      next.handle(request).pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status !== 401) return throwError(() => err);

          // 401 → on tente un refresh si possible
          if (this.auth.isRefreshing) {
            // on attend la fin du refresh, puis on rejoue
            return new Observable<HttpEvent<any>>(observer => {
              this.auth.enqueueDuringRefresh(() => {
                const retried = attach(this.auth.accessToken);
                next.handle(retried).subscribe(observer);
              });
            });
          }

          if (!this.auth.isAccessExpired()) {
            // Token encore valide ? alors c'est un vrai 401 métier
            return throwError(() => err);
          }

          // Lance le refresh, puis rejoue
          return this.auth.refresh().pipe(
            switchMap(() => next.handle(attach(this.auth.accessToken))),
            catchError(refreshErr => {
              this.auth.logout();
              return throwError(() => refreshErr);
            })
          );
        })
      );

    // si token expiré et pas en refresh: on rafraîchit d’abord
    if (this.auth.isAccessExpired() && !this.auth.isRefreshing) {
      return this.auth.refresh().pipe(
        switchMap(() => run(attach(this.auth.accessToken))),
        catchError(e => {
          this.auth.logout();
          return throwError(() => e);
        })
      );
    }

    // sinon on envoie direct avec le token courant
    return run(attach(this.auth.accessToken));
  }
}
