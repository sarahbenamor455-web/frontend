import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { VerifiedBadgeComponent } from '../../shared/components/verified-badge/verified-badge.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, VerifiedBadgeComponent],
  template: `
    <div class="profile-container">
      @if (isLoadingUser()) {
        <!-- Loading Skeleton -->
        <div class="profile-card text-center loading-state">
          <div class="spinner spinner-dark" aria-hidden="true"></div>
          <p class="loading-text">Loading profile details...</p>
        </div>
      } @else if (errorMessage() && !currentUser()) {
        <!-- Server Unreachable / Error State instead of a blank state -->
        <div class="profile-card text-center error-card-state">
          <div class="alert alert-error" role="alert">
            <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
            </svg>
            <span>{{ errorMessage() }}</span>
          </div>
          <div class="error-actions">
            <button type="button" class="btn btn-primary" (click)="loadProfile()">
              Try Again
            </button>
            <button type="button" class="btn btn-secondary" (click)="onLogout()">
              Go to Login
            </button>
          </div>
        </div>
      } @else if (currentUser(); as user) {
        <div class="profile-card">
          <!-- Notification Banners -->
          @if (successMessage()) {
            <div class="alert alert-success" role="status">
              <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
              </svg>
              <span>{{ successMessage() }}</span>
            </div>
          }

          @if (errorMessage()) {
            <div class="alert alert-error" role="alert">
              <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
              </svg>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <!-- Header Section with Avatar -->
          <div class="profile-header">
            <div class="avatar-wrapper">
              <img
                [src]="displayAvatar(user)"
                [alt]="user.firstname + ' ' + user.lastname + ' profile picture'"
                class="profile-avatar"
              />
              @if (isEditMode()) {
                <label for="profilepic-input" class="avatar-edit-overlay" title="Upload new picture">
                  <svg class="camera-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                  </svg>
                </label>
              }
            </div>

            <!-- Profile Title, Role & Verified Badge (View Mode) -->
            <div class="profile-title-area">
              <div class="title-with-badge">
                <h1 class="user-fullname">{{ user.firstname }} {{ user.lastname }}</h1>
                <!-- Role displayed as text ("Student" or "Alumni") next to the verified badge -->
                <span class="role-badge-text">{{ formatRole(user.role) }}</span>
                <!-- Reusable Standalone Verified Badge -->
                <app-verified-badge [isVerified]="user.isVerified" size="md"></app-verified-badge>
              </div>
              <p class="user-email-text">{{ user.email }}</p>
            </div>
          </div>

          <!-- VIEW MODE -->
          @if (!isEditMode()) {
            <div class="profile-details-grid">
              <div class="detail-item">
                <span class="detail-label">First Name</span>
                <span class="detail-value">{{ user.firstname }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Last Name</span>
                <span class="detail-value">{{ user.lastname }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">University Email</span>
                <span class="detail-value">{{ user.email }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Role</span>
                <span class="detail-value">{{ formatRole(user.role) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Date of Graduation</span>
                <span class="detail-value">
                  {{ user.date_of_graduation || 'Not specified' }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Verification Status</span>
                <div class="detail-value">
                  <app-verified-badge [isVerified]="user.isVerified" size="sm"></app-verified-badge>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="profile-actions">
              <button
                type="button"
                class="btn btn-primary"
                (click)="enableEditMode(user)"
              >
                <svg class="action-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                class="btn btn-outline-danger"
                (click)="onLogout()"
              >
                <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          } @else {
            <!-- EDIT MODE FORM (Role cannot be edited) -->
            <form [formGroup]="editProfileForm" (ngSubmit)="onSaveProfile()" class="edit-profile-form" novalidate>
              <h2 class="edit-section-title">Edit Personal Details</h2>

              <!-- Image File Upload with Client Checks (PNG, JPEG, WEBP; max 2 MB) -->
              <div class="form-group">
                <label class="form-label" for="profilepic-input">
                  Profile Picture <span class="form-hint">(PNG, JPEG, or WEBP only, max 2 MB)</span>
                </label>
                <input
                  id="profilepic-input"
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  (change)="onFileSelected($event)"
                  class="form-input file-input"
                />
                @if (imageError()) {
                  <div class="error-message">{{ imageError() }}</div>
                }
                @if (livePreviewUrl()) {
                  <div class="live-preview-box">
                    <span class="form-hint">Selected image preview:</span>
                    <img [src]="livePreviewUrl()" alt="New profile picture preview" class="preview-thumbnail" />
                  </div>
                }
              </div>

              <!-- First Name -->
              <div class="form-group">
                <label for="edit-firstname" class="form-label">
                  First Name <span class="required-star">*</span>
                </label>
                <input
                  id="edit-firstname"
                  type="text"
                  formControlName="firstname"
                  class="form-input"
                  [class.is-invalid]="isEditFieldInvalid('firstname')"
                />
                @if (isEditFieldInvalid('firstname')) {
                  <div class="error-message">First name cannot be empty.</div>
                }
              </div>

              <!-- Last Name -->
              <div class="form-group">
                <label for="edit-lastname" class="form-label">
                  Last Name <span class="required-star">*</span>
                </label>
                <input
                  id="edit-lastname"
                  type="text"
                  formControlName="lastname"
                  class="form-input"
                  [class.is-invalid]="isEditFieldInvalid('lastname')"
                />
                @if (isEditFieldInvalid('lastname')) {
                  <div class="error-message">Last name cannot be empty.</div>
                }
              </div>

              <!-- Save & Cancel Buttons -->
              <div class="edit-actions">
                <button
                  type="submit"
                  class="btn btn-primary"
                  [disabled]="editProfileForm.invalid || isSaving() || !!imageError()"
                >
                  @if (isSaving()) {
                    <span class="spinner" aria-hidden="true"></span>
                    <span>Saving Changes...</span>
                  } @else {
                    <span>Save Changes</span>
                  }
                </button>

                <button
                  type="button"
                  class="btn btn-secondary"
                  (click)="cancelEditMode()"
                  [disabled]="isSaving()"
                >
                  Cancel
                </button>
              </div>
            </form>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 800px;
      margin: 2rem auto;
      padding: 0 1rem;
    }

    .profile-card {
      background-color: #ffffff;
      border-radius: 14px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
      border: 1px solid #e2e8f0;
      padding: 2.25rem;
    }

    .loading-state,
    .error-card-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3.5rem 2rem;
      gap: 1.25rem;
    }

    .loading-text {
      color: #64748b;
      font-size: 0.95rem;
    }

    .error-actions {
      display: flex;
      gap: 0.75rem;
    }

    .alert-icon {
      width: 1.25rem;
      height: 1.25rem;
      flex-shrink: 0;
    }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 1.75rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid #f1f5f9;
      margin-bottom: 2rem;
    }

    @media (max-width: 600px) {
      .profile-header {
        flex-direction: column;
        text-align: center;
      }
    }

    .avatar-wrapper {
      position: relative;
      flex-shrink: 0;
    }

    .profile-avatar {
      width: 7.5rem;
      height: 7.5rem;
      border-radius: 9999px;
      object-fit: cover;
      border: 3px solid #0d9488;
      box-shadow: 0 4px 6px -1px rgba(13, 148, 136, 0.15);
      background-color: #f1f5f9;
    }

    .avatar-edit-overlay {
      position: absolute;
      bottom: 0.25rem;
      right: 0.25rem;
      background-color: #0d9488;
      color: #ffffff;
      padding: 0.45rem;
      border-radius: 9999px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      transition: background-color 0.15s ease;
    }

    .avatar-edit-overlay:hover {
      background-color: #0f766e;
    }

    .camera-icon {
      width: 1.15rem;
      height: 1.15rem;
    }

    .profile-title-area {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .title-with-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .user-fullname {
      font-size: 1.65rem;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.01em;
      margin: 0;
    }

    .role-badge-text {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.75rem;
      font-size: 0.85rem;
      font-weight: 700;
      border-radius: 9999px;
      background-color: #f0fdfa;
      color: #0f766e;
      border: 1px solid #ccfbf1;
      letter-spacing: 0.02em;
    }

    .user-email-text {
      color: #64748b;
      font-size: 0.95rem;
    }

    .profile-details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    @media (max-width: 600px) {
      .profile-details-grid {
        grid-template-columns: 1fr;
      }
    }

    .detail-item {
      background-color: #f8fafc;
      border: 1px solid #f1f5f9;
      border-radius: 10px;
      padding: 0.9rem 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .detail-label {
      font-size: 0.775rem;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .detail-value {
      font-size: 1rem;
      font-weight: 600;
      color: #1e293b;
    }

    .profile-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding-top: 1.5rem;
      border-top: 1px solid #f1f5f9;
      flex-wrap: wrap;
    }

    .action-icon {
      width: 1.1rem;
      height: 1.1rem;
    }

    .edit-section-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 1.5rem;
    }

    .file-input {
      padding: 0.45rem;
    }

    .live-preview-box {
      margin-top: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .preview-thumbnail {
      width: 5.5rem;
      height: 5.5rem;
      border-radius: 9999px;
      object-fit: cover;
      border: 2px solid #0d9488;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .edit-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-top: 1.5rem;
    }
  `]
})
export class ProfileComponent implements OnInit, OnDestroy {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  // Default clean SVG avatar for fallback
  readonly defaultAvatar =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2394a3b8'%3E%3Cpath fill-rule='evenodd' d='M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z' clip-rule='evenodd' /%3E%3C/svg%3E";

  // Reactive state signals
  readonly currentUser = this.authService.currentUser;
  readonly isLoadingUser = signal<boolean>(true);
  readonly isEditMode = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly imageError = signal<string | null>(null);
  readonly livePreviewUrl = signal<string | null>(null);

  // Selected file for profile picture upload
  private selectedFile: File | null = null;

  /**
   * Edit profile reactive form (Only firstname and lastname; role is NOT editable)
   */
  readonly editProfileForm: FormGroup = this.fb.group({
    firstname: ['', [Validators.required]],
    lastname: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  ngOnDestroy(): void {
    // Clean up created object URL to prevent memory leaks
    this.revokePreviewUrl();
  }

  /**
   * Load current user profile from GET /api/auth/me
   */
  loadProfile(): void {
    this.isLoadingUser.set(true);
    this.errorMessage.set(null);

    this.authService.getMe().subscribe({
      next: () => {
        this.isLoadingUser.set(false);
      },
      error: (err) => {
        this.isLoadingUser.set(false);
        // Handle server errors (status 0: server unreachable, backend message, or redirect)
        if (err.status === 0) {
          this.errorMessage.set('Cannot reach the server. Try again later.');
        } else if (err.error?.message) {
          this.errorMessage.set(err.error.message);
        } else {
          this.router.navigate(['/login']);
        }
      }
    });
  }

  /** Format user role to display text ("Student" or "Alumni") */
  formatRole(role?: string): string {
    if (!role) return 'Student';
    return role.toLowerCase() === 'alumni' ? 'Alumni' : 'Student';
  }

  /** Display profile picture with fallback to default avatar */
  displayAvatar(user: User): string {
    if (this.livePreviewUrl()) {
      return this.livePreviewUrl()!;
    }
    return user.profilepic || this.defaultAvatar;
  }

  /** Switch to edit profile mode and populate form fields */
  enableEditMode(user: User): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.imageError.set(null);
    this.selectedFile = null;
    this.revokePreviewUrl();

    this.editProfileForm.patchValue({
      firstname: user.firstname,
      lastname: user.lastname
    });

    this.isEditMode.set(true);
  }

  /** Cancel edit mode and reset preview */
  cancelEditMode(): void {
    this.revokePreviewUrl();
    this.selectedFile = null;
    this.imageError.set(null);
    this.isEditMode.set(false);
  }

  isEditFieldInvalid(fieldName: string): boolean {
    const field = this.editProfileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  /**
   * Image file selection handler:
   * - Client checks: image types only: png, jpeg, webp
   * - Client checks: max 2 MB (2 * 1024 * 1024 bytes)
   * - Shows a clear error message when a file is rejected
   * - Generates live preview using URL.createObjectURL
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.imageError.set(null);

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    // Check allowed image types: png, jpeg, webp
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp'];
    const hasAllowedMime = allowedMimeTypes.includes(file.type.toLowerCase());
    const hasAllowedExt = /\.(png|jpe?g|webp)$/i.test(file.name);

    if (!hasAllowedMime && !hasAllowedExt) {
      this.imageError.set('Only PNG, JPEG, and WEBP image files are allowed.');
      input.value = '';
      return;
    }

    // Check max file size: 2 MB maximum (2 * 1024 * 1024 bytes)
    const MAX_SIZE_BYTES = 2 * 1024 * 1024;
    if (file.size > MAX_SIZE_BYTES) {
      this.imageError.set('Image size must be less than 2 MB.');
      input.value = '';
      return;
    }

    this.selectedFile = file;

    // Create live preview object URL
    this.revokePreviewUrl();
    const objectUrl = URL.createObjectURL(file);
    this.livePreviewUrl.set(objectUrl);
  }

  private revokePreviewUrl(): void {
    const current = this.livePreviewUrl();
    if (current) {
      URL.revokeObjectURL(current);
      this.livePreviewUrl.set(null);
    }
  }

  /**
   * Save edited profile details:
   * // TODO: backend route PUT /auth/profile (multipart: firstname, lastname, profilepic)
   * Sends multipart/form-data with FormData containing firstname, lastname, and profilepic.
   * Note: The browser automatically sets the multipart Content-Type and boundary header.
   */
  onSaveProfile(): void {
    if (this.editProfileForm.invalid || this.imageError()) {
      this.editProfileForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const formData = new FormData();
    formData.append('firstname', this.editProfileForm.value.firstname.trim());
    formData.append('lastname', this.editProfileForm.value.lastname.trim());

    if (this.selectedFile) {
      formData.append('profilepic', this.selectedFile);
    }

    this.authService.updateProfile(formData).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.successMessage.set('Profile updated successfully!');
        this.isEditMode.set(false);
        this.revokePreviewUrl();
        this.selectedFile = null;

        // If backend returned the updated user, update currentUser signal
        if (res.user) {
          this.authService.currentUser.set(res.user);
        }
      },
      error: (err) => {
        this.isSaving.set(false);
        if (err.status === 0) {
          this.errorMessage.set('Cannot reach the server. Try again later.');
        } else if (err.error?.message) {
          this.errorMessage.set(err.error.message);
        } else {
          this.errorMessage.set('Failed to update profile. Please try again.');
        }
      }
    });
  }

  /** Logout action */
  onLogout(): void {
    this.authService.logout();
  }
}
