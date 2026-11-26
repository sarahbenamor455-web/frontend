import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <!-- Brand Header -->
        <div class="auth-header">
          <div class="auth-logo" aria-hidden="true">
            <svg width="38" height="38" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="15" cy="15" r="14" fill="#1d4ed8" fill-opacity="0.1" />
              <circle cx="11" cy="15" r="5.5" fill="#1d4ed8" />
              <circle cx="20" cy="13" r="4" fill="#38bdf8" />
              <path d="M14.5 15.5C16.5 15.5 17.5 14.5 18.5 13.5" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round" />
            </svg>
            <span class="logo-name">Aluma</span>
          </div>
          <h1 class="auth-title">Welcome back</h1>
          <p class="auth-subtitle">Sign in to your account with your university credentials</p>
        </div>

        <!-- Registration Success Notification -->
        @if (successMessage()) {
          <div class="alert alert-success" role="status" aria-live="polite">
            <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
            </svg>
            <div>{{ successMessage() }}</div>
          </div>
        }

        <!-- Server Error Notification -->
        @if (serverErrorMessage()) {
          <div class="alert alert-error" role="alert" aria-live="assertive">
            <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
            </svg>
            <div>{{ serverErrorMessage() }}</div>
          </div>
        }

        <!-- Login Form -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" novalidate>
          <!-- Email Input -->
          <div class="form-group">
            <label for="login-email" class="form-label">
              University Email <span class="required-star">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              formControlName="email"
              placeholder="jane.doe@university.edu"
              class="form-input"
              [class.is-invalid]="isFieldInvalid('email')"
              autocomplete="email"
            />
            @if (isFieldInvalid('email')) {
              @if (loginForm.get('email')?.hasError('required')) {
                <div class="error-message">Email is required.</div>
              } @else if (loginForm.get('email')?.hasError('email')) {
                <div class="error-message">Please enter a valid email address.</div>
              }
            }
          </div>

          <!-- Password Input -->
          <div class="form-group">
            <label for="login-password" class="form-label">
              Password <span class="required-star">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              formControlName="password"
              placeholder="••••••••"
              class="form-input"
              [class.is-invalid]="isFieldInvalid('password')"
              autocomplete="current-password"
            />
            @if (isFieldInvalid('password')) {
              <div class="error-message">Password is required.</div>
            }
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn btn-primary btn-block"
            [disabled]="loginForm.invalid || isSubmitting()"
          >
            @if (isSubmitting()) {
              <span class="spinner" aria-hidden="true"></span>
              <span>Signing in...</span>
            } @else {
              <span>Log in</span>
            }
          </button>
        </form>

        <!-- Footer Link -->
        <div class="auth-footer">
          <span>Don't have an account?</span>
          <a routerLink="/signup" class="link-bold">Sign up</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .auth-logo {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .logo-name {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--primary);
      letter-spacing: -0.02em;
    }

    .auth-title {
      font-size: 1.65rem;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 0.35rem;
      letter-spacing: -0.02em;
    }

    .auth-subtitle {
      font-size: 0.9rem;
      color: var(--muted);
      line-height: 1.45;
    }

    .alert-icon {
      width: 1.25rem;
      height: 1.25rem;
      flex-shrink: 0;
    }

    .auth-footer {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.4rem;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--slate-100);
      font-size: 0.9rem;
      color: var(--muted);
    }

    .link-bold {
      color: var(--primary);
      font-weight: 700;
    }

    .link-bold:hover {
      color: var(--primary-dark);
      text-decoration: underline;
    }
  `]
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly isSubmitting = signal<boolean>(false);
  readonly serverErrorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      if (params.get('registered') === 'true') {
        this.successMessage.set('Account created successfully! Please log in with your credentials.');
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.serverErrorMessage.set(null);
    this.isSubmitting.set(true);

    const { email, password } = this.loginForm.value;

    this.authService.login({ email: email.trim().toLowerCase(), password }).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 0) {
          this.serverErrorMessage.set('Cannot reach the backend server. Please make sure MySQL and Node.js are running on port 3000.');
        } else if (err.status === 401) {
          this.serverErrorMessage.set(err.error?.message || 'Invalid email or password.');
        } else if (err.error?.message) {
          this.serverErrorMessage.set(err.error.message);
        } else {
          this.serverErrorMessage.set('An error occurred during login. Please try again.');
        }
      }
    });
  }
}
