import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth/auth.service';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const error401Interceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        auth.logout();
        // Redirection simple vers login
        location.href = '/';
      }
      return throwError(() => err);
    })
  );
};
