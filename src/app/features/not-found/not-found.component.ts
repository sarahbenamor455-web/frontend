import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="not-found-wrapper">
      <div class="not-found-card card-glass text-center">
        <div class="code-badge">404</div>
        <h1 class="title">Page Not Found</h1>
        <p class="desc">
          The page you are looking for does not exist or has been moved.
        </p>
        <div class="actions">
          <a routerLink="/" class="btn btn-primary">
            Return to Aluma home
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .not-found-wrapper {
      min-height: calc(100vh - 200px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1.5rem;
    }

    .not-found-card {
      max-width: 500px;
      width: 100%;
      padding: 3rem 2rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .code-badge {
      font-size: 4rem;
      font-weight: 900;
      line-height: 1;
      background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .title {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.02em;
    }

    .desc {
      color: var(--muted);
      font-size: 1rem;
      line-height: 1.6;
      max-width: 380px;
    }

    .actions {
      margin-top: 1rem;
    }
  `]
})
export class NotFoundComponent {}
