import { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { TokenStorage } from './token-storage.service';
import { ToastService } from '../../shared/toast.service'; // ★

export const jwtRefreshInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn): Observable<HttpEvent<any>> => {
  const auth = inject(AuthService);
  const storage = inject(TokenStorage);
  const router = inject(Router);
  const toast = inject(ToastService); // ★

  const isAuthCall = req.url.includes('/auth/login') || req.url.includes('/auth/refresh') || req.url.includes('/auth/logout');

  const withAuth = !isAuthCall && storage.accessToken
    ? req.clone({ setHeaders: { Authorization: `Bearer ${storage.accessToken}` } })
    : req;

  return next(withAuth).pipe(
    catchError(err => {
      if ((err.status === 401 || err.status === 403) && !isAuthCall && storage.refreshToken) {
        return auth.refresh().pipe(
          switchMap(ok => {
            if (!ok) {
              toast.error('Session expirée — veuillez vous reconnecter.'); // ★
              auth.logout();
              router.navigate(['/login'], { queryParams: { redirect: location.pathname } });
              return throwError(() => err);
            }
            const retried = withAuth.clone({
              setHeaders: { Authorization: `Bearer ${storage.accessToken}` }
            });
            return next(retried);
          }),
          catchError(e2 => {
            toast.error('Session expirée — veuillez vous reconnecter.'); // ★
            auth.logout();
            router.navigate(['/login'], { queryParams: { redirect: location.pathname } });
            return throwError(() => e2);
          })
        );
      }
      return throwError(() => err);
    })
  );
};
