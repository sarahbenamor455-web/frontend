import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { VerifiedBadgeComponent } from '../verified-badge/verified-badge.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, VerifiedBadgeComponent],
  template: `
    <nav class="navbar" role="navigation" aria-label="Main Navigation">
      <div class="nav-container">
        <!-- Brand Logo & Name: Aluma -->
        <a routerLink="/" class="nav-brand" (click)="closeMobileMenu()">
          <span class="brand-logo" aria-hidden="true">
            <!-- Inline SVG Logo: Two connected circles suggesting Mentor & Student -->
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="15" cy="15" r="14" fill="#1d4ed8" fill-opacity="0.1" />
              <circle cx="11" cy="15" r="5.5" fill="#1d4ed8" />
              <circle cx="20" cy="13" r="4" fill="#38bdf8" />
              <path d="M14.5 15.5C16.5 15.5 17.5 14.5 18.5 13.5" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round" />
            </svg>
          </span>
          <span class="brand-title">Aluma</span>
        </a>

        <!-- Mobile Menu Hamburger Button -->
        <button
          type="button"
          class="mobile-toggle"
          (click)="toggleMobileMenu()"
          [attr.aria-expanded]="mobileMenuOpen()"
          aria-label="Toggle navigation menu"
        >
          <svg class="toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            @if (mobileMenuOpen()) {
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            } @else {
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>

        <!-- Navigation Links and Auth Actions -->
        <div class="nav-menu" [class.is-open]="mobileMenuOpen()">
          <!-- Public Informational Links -->
          <div class="nav-center-links">
            <a
              routerLink="/"
              fragment="how-it-works"
              class="nav-link"
              (click)="closeMobileMenu()"
            >
              How it works
            </a>
            <a
              routerLink="/"
              fragment="features"
              class="nav-link"
              (click)="closeMobileMenu()"
            >
              Features
            </a>
            <a
              routerLink="/"
              fragment="for-students"
              class="nav-link"
              (click)="closeMobileMenu()"
            >
              For students
            </a>
            <a
              routerLink="/"
              fragment="for-alumni"
              class="nav-link"
              (click)="closeMobileMenu()"
            >
              For alumni
            </a>
          </div>

          <!-- Auth Condition: Logged-in vs Guest -->
          @if (authService.currentUser(); as user) {
            <div class="user-session">
              <a
                routerLink="/dashboard"
                routerLinkActive="active-nav-link"
                class="btn-dashboard"
                (click)="closeMobileMenu()"
              >
                My dashboard
              </a>

              <a routerLink="/profile" class="user-profile-badge" (click)="closeMobileMenu()">
                @if (user.profilepic) {
                  <img
                    [src]="user.profilepic"
                    [alt]="user.firstname + ' avatar'"
                    class="avatar-img"
                  />
                } @else {
                  <div class="avatar-fallback">
                    {{ user.firstname.charAt(0) }}{{ user.lastname.charAt(0) }}
                  </div>
                }
                <span class="user-name">{{ user.firstname }}</span>
                <app-verified-badge [isVerified]="user.isVerified" size="sm"></app-verified-badge>
              </a>

              <button
                type="button"
                class="btn-logout"
                (click)="onLogout()"
                aria-label="Log out of account"
              >
                Log out
              </button>
            </div>
          } @else {
            <div class="guest-actions">
              <a
                routerLink="/login"
                class="nav-link link-login"
                (click)="closeMobileMenu()"
              >
                Log in
              </a>
              <a
                routerLink="/signup"
                class="btn btn-primary btn-get-started"
                (click)="closeMobileMenu()"
              >
                <span>Get started</span>
                <svg class="btn-arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clip-rule="evenodd" />
                </svg>
              </a>
            </div>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid rgba(207, 224, 255, 0.6);
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 10px rgba(15, 27, 77, 0.03);
    }

    .nav-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0.85rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      text-decoration: none;
    }

    .brand-logo {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-title {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--primary);
      letter-spacing: -0.02em;
    }

    .mobile-toggle {
      display: none;
      background: none;
      border: 1px solid var(--slate-200);
      border-radius: var(--radius-sm);
      padding: 0.45rem;
      cursor: pointer;
      color: var(--text);
    }

    .toggle-icon {
      width: 1.35rem;
      height: 1.35rem;
    }

    .nav-menu {
      display: flex;
      align-items: center;
      gap: 1.75rem;
    }

    .nav-center-links {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .nav-link {
      color: var(--muted);
      font-weight: 600;
      font-size: 0.92rem;
      padding: 0.5rem 0.85rem;
      border-radius: var(--radius-full);
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .nav-link:hover {
      color: var(--primary);
      background-color: var(--primary-50);
      text-decoration: none;
    }

    .guest-actions {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .link-login {
      color: var(--text);
    }

    .link-login:hover {
      color: var(--primary);
    }

    .btn-get-started {
      padding: 0.55rem 1.25rem;
      font-size: 0.9rem;
    }

    .btn-arrow {
      width: 1rem;
      height: 1rem;
    }

    .user-session {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .btn-dashboard {
      background: var(--primary-50);
      color: var(--primary);
      border: 1px solid var(--primary-200);
      padding: 0.45rem 1rem;
      border-radius: var(--radius-full);
      font-size: 0.88rem;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .btn-dashboard:hover,
    .btn-dashboard.active-nav-link {
      background: var(--primary);
      color: #ffffff;
      border-color: var(--primary);
      text-decoration: none;
    }

    .user-profile-badge {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: var(--text);
      font-weight: 600;
      font-size: 0.9rem;
    }

    .user-profile-badge:hover .user-name {
      color: var(--primary);
    }

    .avatar-img {
      width: 2rem;
      height: 2rem;
      border-radius: 9999px;
      object-fit: cover;
      border: 2px solid var(--accent);
    }

    .avatar-fallback {
      width: 2rem;
      height: 2rem;
      border-radius: 9999px;
      background: var(--primary-100);
      color: var(--primary);
      font-weight: 700;
      font-size: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1.5px solid var(--primary-200);
    }

    .btn-logout {
      background: none;
      border: 1px solid var(--slate-200);
      color: var(--muted);
      padding: 0.4rem 0.8rem;
      border-radius: var(--radius-full);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .btn-logout:hover {
      background: #fef2f2;
      color: #dc2626;
      border-color: #fecaca;
    }

    @media (max-width: 840px) {
      .mobile-toggle {
        display: block;
      }

      .nav-menu {
        display: none;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: #ffffff;
        border-bottom: 1px solid var(--slate-200);
        padding: 1.25rem 1.5rem;
        flex-direction: column;
        align-items: stretch;
        gap: 1.25rem;
        box-shadow: 0 10px 25px rgba(15, 27, 77, 0.08);
      }

      .nav-menu.is-open {
        display: flex;
      }

      .nav-center-links {
        flex-direction: column;
        align-items: stretch;
      }

      .guest-actions,
      .user-session {
        flex-direction: column;
        align-items: stretch;
      }

      .btn-get-started,
      .btn-dashboard,
      .btn-logout {
        text-align: center;
        justify-content: center;
      }
    }
  `]
})
export class NavbarComponent {
  readonly authService = inject(AuthService);

  readonly mobileMenuOpen = signal<boolean>(false);

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  onLogout(): void {
    this.closeMobileMenu();
    this.authService.logout();
  }
}
