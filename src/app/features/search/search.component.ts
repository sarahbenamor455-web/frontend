import { Component, OnInit, inject, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  UserService,
  SearchUserItem,
  SearchFilterOptions,
  SearchParams
} from '../../core/services/user.service';
import { VerifiedBadgeComponent } from '../../shared/components/verified-badge/verified-badge.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, VerifiedBadgeComponent],
  template: `
    <div class="search-page">
      <div class="container">
        <!-- Page Header -->
        <header class="page-header">
          <h1 class="page-title">Find Mentors & Alumni</h1>
          <p class="page-subtitle">
            Connect with graduates and students across industries, fields of study, and availability slots.
          </p>
        </header>

        <!-- Search Controls & Filters Section -->
        <section class="filters-card" aria-label="Search and filters">
          <form [formGroup]="searchForm" class="search-form">
            <!-- Text Search Input (debounced by 300ms) -->
            <div class="search-input-wrapper">
              <span class="search-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd" />
                </svg>
              </span>
              <input
                id="search-query"
                type="text"
                formControlName="q"
                placeholder="Search by name, industry, or keywords in bio..."
                class="form-input search-input"
                aria-label="Search query"
              />
              @if (searchForm.get('q')?.value) {
                <button
                  type="button"
                  class="clear-input-btn"
                  (click)="clearQuery()"
                  aria-label="Clear search input"
                >
                  ✕
                </button>
              }
            </div>

            <!-- Filter Controls Grid -->
            <div class="filters-grid">
              <!-- Role Filter -->
              <div class="filter-group">
                <label for="filter-role" class="filter-label">Role</label>
                <select id="filter-role" formControlName="role" class="form-select">
                  <option value="">All Roles</option>
                  <option value="alumni">Alumni</option>
                  <option value="student">Student</option>
                </select>
              </div>

              <!-- Industry Filter (populated dynamically from /filters) -->
              <div class="filter-group">
                <label for="filter-industry" class="filter-label">Industry</label>
                <select id="filter-industry" formControlName="industry" class="form-select">
                  <option value="">All Industries</option>
                  @for (ind of filterOptions().industries; track ind) {
                    <option [value]="ind">{{ ind }}</option>
                  }
                </select>
              </div>

              <!-- Day Filter -->
              <div class="filter-group">
                <label for="filter-day" class="filter-label">Day</label>
                <select id="filter-day" formControlName="day" class="form-select">
                  <option value="">Any Day</option>
                  @for (day of filterOptions().days; track day) {
                    <option [value]="day">{{ day }}</option>
                  }
                </select>
              </div>

              <!-- Time Slot Filter -->
              <div class="filter-group">
                <label for="filter-timeslot" class="filter-label">Time Slot</label>
                <select id="filter-timeslot" formControlName="timeSlot" class="form-select">
                  <option value="">Any Time</option>
                  @for (slot of filterOptions().timeSlots; track slot) {
                    <option [value]="slot">{{ slot }}</option>
                  }
                </select>
              </div>

              <!-- Sort Order -->
              <div class="filter-group">
                <label for="filter-sort" class="filter-label">Sort By</label>
                <select id="filter-sort" formControlName="sort" class="form-select">
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest Members</option>
                  <option value="name">Name (A-Z)</option>
                </select>
              </div>
            </div>

            <!-- Active Filters Summary & Reset -->
            @if (hasActiveFilters()) {
              <div class="filter-actions">
                <button type="button" class="btn-link-reset" (click)="resetFilters()">
                  Reset all filters
                </button>
              </div>
            }
          </form>
        </section>

        <!-- Results Counter & Status -->
        <div class="results-header">
          <span class="results-count">
            @if (!isLoading()) {
              Found <strong>{{ totalResults() }}</strong> {{ totalResults() === 1 ? 'member' : 'members' }}
            } @else {
              Searching members...
            }
          </span>
        </div>

        <!-- Loading State -->
        @if (isLoading()) {
          <div class="state-card loading-state" role="status" aria-live="polite">
            <div class="spinner" aria-hidden="true"></div>
            <p class="state-text">Loading mentors & alumni...</p>
          </div>
        }

        <!-- Error State -->
        @if (!isLoading() && errorMessage()) {
          <div class="state-card error-state" role="alert">
            <span class="state-icon">⚠️</span>
            <p class="state-text">{{ errorMessage() }}</p>
            <button type="button" class="btn-retry" (click)="loadUsers()">Try Again</button>
          </div>
        }

        <!-- No Results State -->
        @if (!isLoading() && !errorMessage() && users().length === 0) {
          <div class="state-card empty-state">
            <div class="empty-icon-circle">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <h2 class="empty-title">No members found</h2>
            <p class="empty-subtitle">
              We couldn't find anyone matching your search or filter criteria. Try adjusting your keywords or clearing filters.
            </p>
            <button type="button" class="btn-primary" (click)="resetFilters()">
              Clear Filters
            </button>
          </div>
        }

        <!-- Results Grid -->
        @if (!isLoading() && !errorMessage() && users().length > 0) {
          <div class="results-grid" role="list">
            @for (user of users(); track user.id) {
              <article class="user-card" role="listitem">
                <!-- Card Header: Name + Badges -->
                <div class="card-header">
                  <div class="user-info">
                    <h2 class="user-name">{{ user.name || (user.firstname + ' ' + user.lastname) }}</h2>
                    <div class="user-badges">
                      <!-- Role Badge -->
                      <span
                        class="role-badge"
                        [class.role-alumni]="user.role === 'alumni'"
                        [class.role-student]="user.role === 'student'"
                      >
                        {{ user.role === 'alumni' ? 'Alumni' : 'Student' }}
                      </span>

                      <!-- Verified Badge -->
                      @if (user.isVerified) {
                        <app-verified-badge [isVerified]="true" size="sm"></app-verified-badge>
                      }
                    </div>
                  </div>
                </div>

                <!-- Industry -->
                <div class="card-meta">
                  <span class="meta-label">Industry:</span>
                  <span class="meta-value">{{ user.industry || 'Not specified' }}</span>
                </div>

                <!-- Short Bio -->
                <p class="card-bio">
                  {{ user.bio || 'No bio provided yet.' }}
                </p>

                <!-- Availability Schedule if available -->
                @if (user.schedule) {
                  <div class="card-schedule">
                    <span class="schedule-icon">🕒</span>
                    <span class="schedule-text">{{ user.schedule }}</span>
                  </div>
                }
              </article>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .search-page {
      min-height: calc(100vh - 70px);
      background-color: #f8fafc;
      padding: 2rem 1rem 4rem;
      font-family: inherit;
      color: #0f172a;
    }

    .container {
      max-width: 1100px;
      margin: 0 auto;
    }

    /* Page Header */
    .page-header {
      margin-bottom: 2rem;
      text-align: center;
    }

    .page-title {
      font-size: 2rem;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.025em;
      margin-bottom: 0.5rem;
    }

    .page-subtitle {
      font-size: 1rem;
      color: #64748b;
      max-width: 600px;
      margin: 0 auto;
    }

    /* Filters Card */
    .filters-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      margin-bottom: 1.5rem;
    }

    .search-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    /* Search Input */
    .search-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }

    .search-icon {
      position: absolute;
      left: 1rem;
      width: 1.25rem;
      height: 1.25rem;
      color: #94a3b8;
      pointer-events: none;
    }

    .search-icon svg {
      width: 100%;
      height: 100%;
    }

    .search-input {
      width: 100%;
      padding: 0.85rem 2.75rem;
      font-size: 1rem;
      border: 1.5px solid #cbd5e1;
      border-radius: 0.75rem;
      background: #ffffff;
      color: #0f172a;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
      outline: none;
    }

    .search-input:focus {
      border-color: #0d9488;
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15);
    }

    .clear-input-btn {
      position: absolute;
      right: 1rem;
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 1rem;
      cursor: pointer;
      padding: 0.25rem;
    }

    .clear-input-btn:hover {
      color: #475569;
    }

    /* Filters Grid */
    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .filter-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .form-select {
      padding: 0.6rem 0.75rem;
      font-size: 0.9rem;
      color: #0f172a;
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      outline: none;
      transition: border-color 0.15s ease;
      cursor: pointer;
    }

    .form-select:focus {
      border-color: #0d9488;
      background-color: #ffffff;
    }

    .filter-actions {
      display: flex;
      justify-content: flex-end;
    }

    .btn-link-reset {
      background: none;
      border: none;
      color: #0d9488;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      padding: 0.25rem 0.5rem;
    }

    .btn-link-reset:hover {
      text-decoration: underline;
    }

    /* Results Header */
    .results-header {
      margin-bottom: 1rem;
      font-size: 0.9rem;
      color: #64748b;
    }

    /* Cards Grid */
    .results-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.25rem;
    }

    /* User Card */
    .user-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 0.875rem;
      padding: 1.25rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }

    .user-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      border-color: #cbd5e1;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .user-name {
      font-size: 1.15rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
      line-height: 1.3;
    }

    .user-badges {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .role-badge {
      display: inline-block;
      padding: 0.2rem 0.6rem;
      font-size: 0.75rem;
      font-weight: 600;
      border-radius: 9999px;
      text-transform: capitalize;
    }

    .role-alumni {
      background-color: #f0fdf4;
      color: #166534;
      border: 1px solid #bbf7d0;
    }

    .role-student {
      background-color: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
    }

    .card-meta {
      font-size: 0.875rem;
      color: #64748b;
      display: flex;
      gap: 0.4rem;
    }

    .meta-label {
      font-weight: 600;
      color: #475569;
    }

    .meta-value {
      color: #0f172a;
      font-weight: 500;
    }

    .card-bio {
      font-size: 0.875rem;
      color: #475569;
      line-height: 1.5;
      margin: 0;
      flex-grow: 1;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-schedule {
      font-size: 0.8rem;
      color: #0d9488;
      background-color: #f0fdfa;
      padding: 0.4rem 0.6rem;
      border-radius: 0.375rem;
      display: flex;
      align-items: center;
      gap: 0.35rem;
      margin-top: auto;
    }

    .schedule-icon {
      font-size: 0.85rem;
    }

    /* State Cards */
    .state-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 3rem 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
    }

    .loading-state .spinner {
      width: 2.25rem;
      height: 2.25rem;
      border: 3px solid #e2e8f0;
      border-top-color: #0d9488;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .state-text {
      color: #64748b;
      font-size: 1rem;
      margin: 0;
    }

    .empty-icon-circle {
      width: 4rem;
      height: 4rem;
      border-radius: 50%;
      background: #f1f5f9;
      color: #94a3b8;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .empty-icon-circle svg {
      width: 2rem;
      height: 2rem;
    }

    .empty-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }

    .empty-subtitle {
      font-size: 0.925rem;
      color: #64748b;
      max-width: 440px;
      margin: 0;
      line-height: 1.5;
    }

    .btn-primary {
      background-color: #0d9488;
      color: #ffffff;
      border: none;
      padding: 0.65rem 1.25rem;
      font-size: 0.9rem;
      font-weight: 600;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: background-color 0.15s ease;
    }

    .btn-primary:hover {
      background-color: #0f766e;
    }

    .btn-retry {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      cursor: pointer;
    }

    .btn-retry:hover {
      background: #e2e8f0;
    }
  `]
})
export class SearchComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);

  /** User list returned by search query */
  readonly users = signal<SearchUserItem[]>([]);
  /** Total matching record count */
  readonly totalResults = signal<number>(0);
  /** Indicates if a search request is in-flight */
  readonly isLoading = signal<boolean>(false);
  /** Holds search error message if request fails */
  readonly errorMessage = signal<string | null>(null);
  /** Dropdown filter lists loaded from /api/users/filters */
  readonly filterOptions = signal<SearchFilterOptions>({
    roles: ['student', 'alumni'],
    industries: [],
    days: [],
    timeSlots: []
  });

  /**
   * Reactive Form for all search & filter controls.
   */
  readonly searchForm: FormGroup = this.fb.group({
    q: [''],
    role: [''],
    industry: [''],
    day: [''],
    timeSlot: [''],
    sort: ['relevance']
  });

  ngOnInit(): void {
    // 1. Fetch available filter options from backend
    this.loadFilterOptions();

    // 2. Perform initial search
    this.loadUsers();

    // 3. Listen to form changes with a 300ms debounce
    this.searchForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.loadUsers();
      });
  }

  /**
   * Fetch filter options from GET /api/users/filters
   */
  loadFilterOptions(): void {
    this.userService.getFilters().subscribe({
      next: (options) => {
        this.filterOptions.set(options);
      },
      error: (err) => {
        console.error('Failed to load filter options:', err);
      }
    });
  }

  /**
   * Execute search with current form parameters
   */
  loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const formValues = this.searchForm.value;
    const params: SearchParams = {
      q: formValues.q || undefined,
      role: formValues.role || undefined,
      industry: formValues.industry || undefined,
      day: formValues.day || undefined,
      timeSlot: formValues.timeSlot || undefined,
      sort: formValues.sort || 'relevance'
    };

    this.userService.searchUsers(params).subscribe({
      next: (response) => {
        this.users.set(response.data || []);
        this.totalResults.set(response.pagination?.total ?? response.data?.length ?? 0);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Search query failed:', err);
        this.errorMessage.set(err.error?.message || 'Could not load search results. Please try again.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Clear only the search text input
   */
  clearQuery(): void {
    this.searchForm.patchValue({ q: '' });
  }

  /**
   * Check if any non-default filter is applied
   */
  hasActiveFilters(): boolean {
    const v = this.searchForm.value;
    return !!(v.q || v.role || v.industry || v.day || v.timeSlot || v.sort !== 'relevance');
  }

  /**
   * Reset all search controls back to initial state
   */
  resetFilters(): void {
    this.searchForm.reset({
      q: '',
      role: '',
      industry: '',
      day: '',
      timeSlot: '',
      sort: 'relevance'
    });
  }
}
