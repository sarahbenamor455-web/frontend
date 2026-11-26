import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Reusable Standalone Component: VerifiedBadgeComponent
 *
 * Displays an account verification badge:
 * - When isVerified is true: Green badge with checkmark ("Verified").
 * - When isVerified is false: Subtle slate badge ("Unverified") if showUnverified is true.
 */
@Component({
  selector: 'app-verified-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isVerified) {
      <span
        class="badge badge-verified"
        [class.badge-sm]="size === 'sm'"
        [class.badge-md]="size === 'md'"
        [class.badge-lg]="size === 'lg'"
        title="Verified University Member"
      >
        <svg class="badge-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
        </svg>
        <span class="badge-text">Verified</span>
      </span>
    } @else if (showUnverified) {
      <span
        class="badge badge-unverified"
        [class.badge-sm]="size === 'sm'"
        [class.badge-md]="size === 'md'"
        [class.badge-lg]="size === 'lg'"
        title="Unverified Member"
      >
        <svg class="badge-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
        </svg>
        <span class="badge-text">Unverified</span>
      </span>
    }
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-weight: 600;
      border-radius: 9999px;
      user-select: none;
      vertical-align: middle;
      line-height: 1;
      letter-spacing: 0.01em;
    }

    .badge-sm {
      padding: 0.2rem 0.55rem;
      font-size: 0.72rem;
    }
    .badge-sm .badge-icon {
      width: 0.85rem;
      height: 0.85rem;
    }

    .badge-md {
      padding: 0.3rem 0.75rem;
      font-size: 0.82rem;
    }
    .badge-md .badge-icon {
      width: 0.95rem;
      height: 0.95rem;
    }

    .badge-lg {
      padding: 0.4rem 0.95rem;
      font-size: 0.9rem;
    }
    .badge-lg .badge-icon {
      width: 1.1rem;
      height: 1.1rem;
    }

    .badge-verified {
      background-color: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .badge-verified .badge-icon {
      color: #059669;
    }

    .badge-unverified {
      background-color: #f1f5f9;
      color: #64748b;
      border: 1px solid #e2e8f0;
    }
    .badge-unverified .badge-icon {
      color: #94a3b8;
    }
  `]
})
export class VerifiedBadgeComponent {
  @Input() isVerified = false;
  @Input() showUnverified = true;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
}
