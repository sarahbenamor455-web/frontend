import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

/**
 * Custom Validator: Validates that the university email ends with .edu or .edu.tn
 * As required by Aluma's verified campus policy.
 */
function eduEmailValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }
  const email = String(control.value).trim().toLowerCase();
  const isValidEdu = email.endsWith('.edu') || email.endsWith('.edu.tn');
  return isValidEdu ? null : { eduEmailRequired: true };
}

/**
 * Custom Validator: Checks that password and confirmPassword match
 */
function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-signup',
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
          <h1 class="auth-title">Create your account</h1>
          <p class="auth-subtitle">Join Aluma with your university email to connect with mentors and peers</p>
        </div>

        <!-- Server Error Banner -->
        @if (serverErrorMessage()) {
          <div class="alert alert-error" role="alert" aria-live="assertive">
            <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
            </svg>
            <div>{{ serverErrorMessage() }}</div>
          </div>
        }

        <!-- Signup Form -->
        <form [formGroup]="signupForm" (ngSubmit)="onSubmit()" novalidate>
          <div class="name-grid">
            <!-- First Name -->
            <div class="form-group">
              <label for="firstname" class="form-label">
                First Name <span class="required-star">*</span>
              </label>
              <input
                id="firstname"
                type="text"
                formControlName="firstname"
                placeholder="Sarah"
                class="form-input"
                [class.is-invalid]="isFieldInvalid('firstname')"
                autocomplete="given-name"
              />
              @if (isFieldInvalid('firstname')) {
                <div class="error-message">First name is required.</div>
              }
            </div>

            <!-- Last Name -->
            <div class="form-group">
              <label for="lastname" class="form-label">
                Last Name <span class="required-star">*</span>
              </label>
              <input
                id="lastname"
                type="text"
                formControlName="lastname"
                placeholder="Ben Amor"
                class="form-input"
                [class.is-invalid]="isFieldInvalid('lastname')"
                autocomplete="family-name"
              />
              @if (isFieldInvalid('lastname')) {
                <div class="error-message">Last name is required.</div>
              }
            </div>
          </div>

          <!-- Role Selector -->
          <div class="form-group">
            <label for="role" class="form-label">
              I am joining as a <span class="required-star">*</span>
            </label>
            <select
              id="role"
              formControlName="role"
              class="form-select"
              [class.is-invalid]="isFieldInvalid('role')"
            >
              <option value="student">Student (seeking guidance & reviews)</option>
              <option value="alumni">Alumni (offering mentorship & advice)</option>
            </select>
          </div>

          <!-- University Email -->
          <div class="form-group">
            <label for="email" class="form-label">
              University Email <span class="required-star">*</span>
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="sarah@university.edu"
              class="form-input"
              [class.is-invalid]="isFieldInvalid('email')"
              autocomplete="email"
            />
            <span class="form-hint">Must end with .edu or .edu.tn</span>
            @if (isFieldInvalid('email')) {
              @if (signupForm.get('email')?.hasError('required')) {
                <div class="error-message">Email address is required.</div>
              } @else if (signupForm.get('email')?.hasError('email')) {
                <div class="error-message">Please enter a valid email format.</div>
              } @else if (signupForm.get('email')?.hasError('eduEmailRequired')) {
                <div class="error-message">A .edu or .edu.tn university email is required.</div>
              }
            }
          </div>

          <!-- Password -->
          <div class="form-group">
            <label for="password" class="form-label">
              Password <span class="required-star">*</span>
            </label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••"
              class="form-input"
              [class.is-invalid]="isFieldInvalid('password')"
              autocomplete="new-password"
            />
            <span class="form-hint">Minimum 6 characters</span>
            @if (isFieldInvalid('password')) {
              @if (signupForm.get('password')?.hasError('required')) {
                <div class="error-message">Password is required.</div>
              } @else if (signupForm.get('password')?.hasError('minlength')) {
                <div class="error-message">Password must be at least 6 characters long.</div>
              }
            }
          </div>

          <!-- Confirm Password -->
          <div class="form-group">
            <label for="confirmPassword" class="form-label">
              Confirm Password <span class="required-star">*</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              placeholder="••••••••"
              class="form-input"
              [class.is-invalid]="isFieldInvalid('confirmPassword') || hasPasswordMismatch()"
              autocomplete="new-password"
            />
            @if (isFieldInvalid('confirmPassword') && signupForm.get('confirmPassword')?.hasError('required')) {
              <div class="error-message">Please confirm your password.</div>
            } @else if (hasPasswordMismatch()) {
              <div class="error-message">Passwords do not match.</div>
            }
          </div>

          <!-- Date of Graduation (Optional) -->
          <div class="form-group">
            <label for="date_of_graduation" class="form-label">
              Date of Graduation <span class="optional-tag">(Optional)</span>
            </label>
            <input
              id="date_of_graduation"
              type="date"
              formControlName="date_of_graduation"
              class="form-input"
            />
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn btn-primary btn-block"
            [disabled]="signupForm.invalid || isSubmitting()"
          >
            @if (isSubmitting()) {
              <span class="spinner" aria-hidden="true"></span>
              <span>Creating account...</span>
            } @else {
              <span>Create account</span>
            }
          </button>
        </form>

        <!-- Footer Link -->
        <div class="auth-footer">
          <span>Already have an account?</span>
          <a routerLink="/login" class="link-bold">Log in</a>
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

    .name-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    @media (max-width: 480px) {
      .name-grid {
        grid-template-columns: 1fr;
      }
    }

    .optional-tag {
      font-size: 0.775rem;
      font-weight: normal;
      color: var(--muted);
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
export class SignupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isSubmitting = signal<boolean>(false);
  readonly serverErrorMessage = signal<string | null>(null);

  readonly signupForm: FormGroup = this.fb.group(
    {
      firstname: ['', [Validators.required]],
      lastname: ['', [Validators.required]],
      role: ['student', [Validators.required]],
      email: ['', [Validators.required, Validators.email, eduEmailValidator]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      date_of_graduation: ['']
    },
    { validators: passwordMatchValidator }
  );

  isFieldInvalid(fieldName: string): boolean {
    const field = this.signupForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  hasPasswordMismatch(): boolean {
    const confirmControl = this.signupForm.get('confirmPassword');
    const isTouched = confirmControl?.touched || confirmControl?.dirty;
    return !!(this.signupForm.hasError('passwordMismatch') && isTouched);
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.serverErrorMessage.set(null);
    this.isSubmitting.set(true);

    const { firstname, lastname, role, email, password, date_of_graduation } = this.signupForm.value;

    const payload = {
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      role: (role || 'student') as 'student' | 'alumni',
      email: email.trim().toLowerCase(),
      password,
      date_of_graduation: date_of_graduation ? date_of_graduation : null
    };

    this.authService.register(payload).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/login'], {
          queryParams: { registered: 'true' }
        });
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 0) {
          this.serverErrorMessage.set('Cannot reach the backend server. Please verify MySQL and Node.js are running.');
        } else if (err.status === 409) {
          this.serverErrorMessage.set(err.error?.message || 'Email already in use. Please log in or use another university email.');
        } else if (err.error?.message) {
          this.serverErrorMessage.set(err.error.message);
        } else {
          this.serverErrorMessage.set('An error occurred during account creation. Please try again.');
        }
      }
    });
  }
}
