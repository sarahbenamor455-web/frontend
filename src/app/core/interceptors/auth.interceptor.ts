import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

/**
 * Functional HTTP Interceptor for Aluma
 *
 * Technical requirement for teacher explanation:
 * 1. Authentication uses an httpOnly cookie named 'accessToken'.
 * 2. Browsers do not send cookies on cross-origin XMLHttpRequest/fetch by default
 *    unless `withCredentials: true` is explicitly configured on the request.
 * 3. We NEVER store tokens in localStorage or read cookies from JavaScript
 *    to prevent Cross-Site Scripting (XSS) token theft.
 * 4. This interceptor clones EVERY outgoing request to include `withCredentials: true`.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  // Clone request and enable withCredentials so the browser includes httpOnly cookies
  const authReq = req.clone({
    withCredentials: true
  });

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 Unauthorized handling:
      // If the server returns 401 and the request was not a background session check or auth route,
      // redirect the user to the login page.
      if (error.status === 401) {
        const isAuthCheck = req.url.includes('/auth/me') || req.url.includes('/auth/login');
        if (!isAuthCheck) {
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
