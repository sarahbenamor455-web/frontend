import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { VerifiedBadgeComponent } from '../../shared/components/verified-badge/verified-badge.component';

/**
 * DashboardComponent (Phase 1 Baseline)
 * Welcomes the authenticated user, displays their role, and provides quick navigation.
 * Full role-specific cards and stats will be expanded in Phase 2.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, VerifiedBadgeComponent],
  template: `
    <div class="dashboard-page">
      <div class="dashboard-container">
        @if (authService.currentUser(); as user) {
          <!-- Header Banner -->
          <header class="dashboard-header card-glass">
            <div class="header-left">
              <div class="avatar-box">
                @if (user.profilepic) {
                  <img [src]="user.profilepic" [alt]="user.firstname" class="user-avatar" />
                } @else {
                  <div class="user-avatar fallback-avatar">
                    {{ user.firstname.charAt(0) }}{{ user.lastname.charAt(0) }}
                  </div>
                }
              </div>
              <div class="header-text">
                <div class="name-badge-row">
                  <h1 class="user-greeting">Welcome back, {{ user.firstname }}!</h1>
                  <app-verified-badge [isVerified]="user.isVerified" size="sm"></app-verified-badge>
                </div>
                <p class="user-meta">
                  <span class="role-pill" [class.alumni-pill]="user.role === 'alumni'" [class.admin-pill]="user.role === 'admin'">
                    {{ user.role }}
                  </span>
                  <span class="email-text">{{ user.email }}</span>
                </p>
              </div>
            </div>

            <div class="header-actions">
              <a routerLink="/profile" class="btn btn-secondary">
                Edit profile
              </a>
            </div>
          </header>

          <!-- Quick Navigation Actions -->
          <section class="quick-nav-section" aria-labelledby="quick-actions-title">
            <h2 id="quick-actions-title" class="section-title">Quick Actions</h2>

            <div class="actions-grid">
              <!-- Student Actions -->
              @if (user.role === 'student') {
                <div class="action-card card-glass">
                  <div class="action-icon">🔍</div>
                  <h3 class="action-title">Search Mentors</h3>
                  <p class="action-desc">Find verified alumni by industry, company, and weekly availability.</p>
                  <a routerLink="/search" class="btn btn-primary">Find mentors</a>
                </div>

                <div class="action-card card-glass">
                  <div class="action-icon">🤝</div>
                  <h3 class="action-title">My Connections</h3>
                  <p class="action-desc">Track connection requests and view shared meeting notes.</p>
                  <a routerLink="/connections" class="btn btn-secondary">View connections</a>
                </div>
              }

              <!-- Alumni Actions -->
              @if (user.role === 'alumni') {
                <div class="action-card card-glass">
                  <div class="action-icon">📋</div>
                  <h3 class="action-title">Mentorship Tracks</h3>
                  <p class="action-desc">Define and manage the guidance tracks you offer to students.</p>
                  <a routerLink="/mentorship" class="btn btn-primary">Manage tracks</a>
                </div>

                <div class="action-card card-glass">
                  <div class="action-icon">📬</div>
                  <h3 class="action-title">Connection Requests</h3>
                  <p class="action-desc">Review student mentorship requests and schedule meetings.</p>
                  <a routerLink="/connections" class="btn btn-secondary">Review requests</a>
                </div>
              }

              <!-- Admin Actions -->
              @if (user.role === 'admin') {
                <div class="action-card card-glass">
                  <div class="action-icon">🛡️</div>
                  <h3 class="action-title">User Management</h3>
                  <p class="action-desc">Manage verified community members and site directory.</p>
                  <a routerLink="/admin/users" class="btn btn-primary">Manage users</a>
                </div>
              }
            </div>
          </section>
        }
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      padding: 3rem 1.5rem;
      min-height: calc(100vh - 120px);
    }

    .dashboard-container {
      max-width: 1100px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 2.5rem;
    }

    .dashboard-header {
      padding: 2.25rem 2.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .user-avatar {
      width: 4.5rem;
      height: 4.5rem;
      border-radius: 9999px;
      object-fit: cover;
      border: 3px solid var(--accent);
      box-shadow: 0 4px 14px rgba(29, 78, 216, 0.15);
    }

    .fallback-avatar {
      background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
      color: #ffffff;
      font-size: 1.5rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .name-badge-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .user-greeting {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.02em;
    }

    .user-meta {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: 0.35rem;
    }

    .role-pill {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: var(--primary-100);
      color: var(--primary);
      padding: 0.2rem 0.65rem;
      border-radius: var(--radius-full);
    }

    .alumni-pill {
      background: #eff6ff;
      color: var(--accent-600);
      border: 1px solid #bfdbfe;
    }

    .admin-pill {
      background: #fef2f2;
      color: #991b1b;
      border: 1px solid #fecaca;
    }

    .email-text {
      font-size: 0.9rem;
      color: var(--muted);
    }

    .section-title {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 1.25rem;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .action-card {
      padding: 2rem 1.75rem;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .action-icon {
      font-size: 2rem;
      margin-bottom: 0.25rem;
    }

    .action-title {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--text);
    }

    .action-desc {
      font-size: 0.92rem;
      color: var(--muted);
      line-height: 1.55;
      margin-bottom: 0.75rem;
    }

    @media (max-width: 768px) {
      .dashboard-header {
        flex-direction: column;
        align-items: flex-start;
        padding: 1.75rem;
      }
    }
  `]
})
export class DashboardComponent {
  readonly authService = inject(AuthService);
}
