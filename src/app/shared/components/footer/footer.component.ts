import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="app-footer" role="contentinfo">
      <div class="footer-container">
        <div class="footer-brand">
          <div class="brand-line">
            <svg width="24" height="24" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <circle cx="15" cy="15" r="14" fill="#1d4ed8" fill-opacity="0.1" />
              <circle cx="11" cy="15" r="5.5" fill="#1d4ed8" />
              <circle cx="20" cy="13" r="4" fill="#38bdf8" />
            </svg>
            <span class="footer-title">Aluma</span>
          </div>
          <p class="footer-tagline">Connecting university students with alumni for career mentorship.</p>
        </div>

        <div class="footer-links">
          <a routerLink="/" fragment="how-it-works">How it works</a>
          <a routerLink="/" fragment="features">Features</a>
          <a routerLink="/login">Log in</a>
          <a routerLink="/signup">Sign up</a>
        </div>

        <div class="footer-bottom">
          <p class="footer-credit">Aluma, a university project, 2026</p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .app-footer {
      background: var(--text);
      color: #cbd5e1;
      padding: 3rem 1.5rem 2rem;
      margin-top: auto;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .footer-container {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .footer-brand {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .brand-line {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .footer-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.01em;
    }

    .footer-tagline {
      font-size: 0.875rem;
      color: #94a3b8;
    }

    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
    }

    .footer-links a {
      color: #cbd5e1;
      font-size: 0.9rem;
      font-weight: 500;
      text-decoration: none;
      transition: color 0.15s ease;
    }

    .footer-links a:hover {
      color: var(--accent);
    }

    .footer-bottom {
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .footer-credit {
      font-size: 0.85rem;
      color: #94a3b8;
    }
  `]
})
export class FooterComponent {}
