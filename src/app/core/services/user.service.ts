import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Available options returned by GET /api/users/filters */
export interface SearchFilterOptions {
  roles: string[];
  industries: string[];
  days: string[];
  timeSlots: string[];
}

/** Query parameters accepted by GET /api/users/search */
export interface SearchParams {
  q?: string;
  role?: string;
  industry?: string;
  sort?: string;
  day?: string;
  timeSlot?: string;
  page?: number;
  limit?: number;
}

/** Individual user card row returned by search */
export interface SearchUserItem {
  id: number;
  firstname: string;
  lastname: string;
  name?: string;
  role: 'student' | 'alumni';
  industry?: string | null;
  bio?: string | null;
  isVerified: boolean;
  schedule?: string | null;
  createdAt?: string;
}

/** Search API Response structure */
export interface SearchResponse {
  data: SearchUserItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Fetch available filter dropdown values (roles, distinct industries, days, time slots)
   * GET /api/users/filters
   */
  getFilters(): Observable<SearchFilterOptions> {
    return this.http.get<SearchFilterOptions>(`${this.apiUrl}/users/filters`);
  }

  /**
   * Search users with debounced query and filters
   * GET /api/users/search?q=...&role=...&industry=...&sort=...&day=...&timeSlot=...
   * Note: The authInterceptor automatically adds Authorization: Bearer <token>.
   */
  searchUsers(params: SearchParams = {}): Observable<SearchResponse> {
    let httpParams = new HttpParams();

    // Append only non-empty parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        httpParams = httpParams.set(key, String(value).trim());
      }
    });

    return this.http.get<SearchResponse>(`${this.apiUrl}/users/search`, {
      params: httpParams
    });
  }
}
