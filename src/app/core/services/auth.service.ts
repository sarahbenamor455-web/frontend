import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, AuthResponse, RegisterPayload, LoginPayload } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Signal storing the currently authenticated user session.
   * Angular components (Navbar, Dashboard, Profile) reactively update when this signal changes.
   */
  readonly currentUser = signal<User | null>(null);

  /**
   * Computed signals for fast synchronous template and guard checks
   */
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly userRole = computed(() => this.currentUser()?.role ?? null);

  /**
   * Register a new user account
   * POST /api/auth/register
   * Email must end in .edu or .edu.tn
   * Note: The user must log in after registration.
   */
  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, payload);
  }

  /**
   * Log in user
   * POST /api/auth/login
   * Backend sets the httpOnly 'accessToken' cookie in the response.
   * Updates currentUser signal with the user data returned by the backend.
   */
  login(credentials: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap((res) => {
        if (res.user) {
          this.currentUser.set(res.user);
        }
      })
    );
  }

  /**
   * Fetch currently logged-in user profile
   * GET /api/auth/me
   * The browser sends the httpOnly cookie automatically via the interceptor.
   */
  getMe(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.apiUrl}/auth/me`).pipe(
      tap({
        next: (res) => {
          if (res?.user) {
            this.currentUser.set(res.user);
          }
        },
        error: () => {
          // If 401 or network error, session is unauthenticated
          this.currentUser.set(null);
        }
      })
    );
  }

  /**
   * Update profile information, availability, and avatar
   * PUT /api/auth/profile (multipart/form-data)
   */
  updateProfile(formData: FormData): Observable<AuthResponse> {
    return this.http.put<AuthResponse>(`${this.apiUrl}/auth/profile`, formData).pipe(
      tap((res) => {
        if (res?.user) {
          this.currentUser.set(res.user);
        }
      })
    );
  }

  /**
   * Log out user
   * Calls POST /api/auth/logout (fire and forget) to clear cookie on the server if supported,
   * resets the client-side signal, and navigates back to landing.
   */
  logout(): void {
    this.http.post(`${this.apiUrl}/auth/logout`, {}).pipe(
      catchError(() => of(null)) // Ignore if route does not exist yet on backend
    ).subscribe(() => {
      this.currentUser.set(null);
      this.router.navigate(['/']);
    });
  }
}
