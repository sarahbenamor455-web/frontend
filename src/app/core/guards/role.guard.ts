import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';
import { map, catchError, of } from 'rxjs';

/**
 * Functional Role Guard: roleGuard
 *
 * Restricts access to routes based on user role ('student' | 'alumni' | 'admin').
 * Usage: canActivate: [authGuard, roleGuard(['alumni'])]
 */
export function roleGuard(allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const user = authService.currentUser();
    if (user) {
      if (allowedRoles.includes(user.role)) {
        return true;
      }
      return router.createUrlTree(['/dashboard']);
    }

    // If user signal not loaded yet, verify via getMe first
    return authService.getMe().pipe(
      map((res) => {
        if (res.user && allowedRoles.includes(res.user.role)) {
          return true;
        }
        return router.createUrlTree(['/dashboard']);
      }),
      catchError(() => of(router.createUrlTree(['/login'])))
    );
  };
}
