import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, catchError, of } from 'rxjs';

/**
 * Functional Route Guard: authGuard
 *
 * Protects authenticated routes (e.g. /dashboard, /profile, /search).
 * Checks if the user is logged in via the currentUser signal:
 * - If user signal exists: allows navigation immediately.
 * - If user signal is null: attempts to verify the session with GET /api/auth/me.
 *   If valid session: allows navigation.
 *   If 401 or error: redirects to /login.
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.currentUser()) {
    return true;
  }

  return authService.getMe().pipe(
    map(() => true),
    catchError(() => of(router.createUrlTree(['/login'])))
  );
};
