import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, catchError } from 'rxjs';
import { LoginService } from '../services/login.service';
import { GlobalErrorService } from '../services/global-error.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const login = inject(LoginService);
  const router = inject(Router);
  const errors = inject(GlobalErrorService);
  const token = login.accessToken;

  const authenticatedRequest =
    token && !request.headers.has('Authorization')
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        token &&
        !request.url.includes('/auth/token')
      ) {
        login.clear();
        errors.show('Your session has expired. Please sign in again.');
        void router.navigateByUrl('/login');
      } else {
        errors.report(error);
      }

      return EMPTY;
    })
  );
};
