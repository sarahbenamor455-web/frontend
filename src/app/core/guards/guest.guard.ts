import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, catchError, of } from 'rxjs';

/**
 * Functional Route Guard: guestGuard
 *
 * Prevents already authenticated users from accessing /login and /signup.
 * - If user signal exists: redirects to /dashboard.
 * - If user signal is null: checks session with GET /api/auth/me.
 *   If authenticated: redirects to /dashboard.
 *   If unauthenticated (401): allows access to guest page.
 */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.currentUser()) {
    return router.createUrlTree(['/dashboard']);
  }

  return authService.getMe().pipe(
    map(() => router.createUrlTree(['/dashboard'])),
    catchError(() => of(true))
  );
};
