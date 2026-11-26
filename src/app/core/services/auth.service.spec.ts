import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;
  let router: Router;

  const mockUser: User = {
    id: 1,
    firstname: 'Sarah',
    lastname: 'Smith',
    email: 'sarah@university.edu',
    role: 'student',
    isVerified: true,
    profilepic: null,
    date_of_graduation: '2026-06-30'
  };

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('should initialize with null currentUser when no token exists', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should register a new user via POST /api/auth/register without setting currentUser', () => {
    const payload = {
      firstname: 'Sarah',
      lastname: 'Smith',
      email: 'sarah@university.edu',
      password: 'password123',
      role: 'student' as const,
      date_of_graduation: '2026-06-30'
    };

    service.register(payload).subscribe((res) => {
      expect(res.message).toBe('Account created');
    });

    const req = httpTesting.expectOne(`${environment.apiUrl}/auth/register`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ message: 'Account created', user: mockUser });

    // Ensure registration does not log the user in
    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should login user, save token to localStorage, and update currentUser signal', () => {
    service.login({ email: 'sarah@university.edu', password: 'password123' }).subscribe((res) => {
      expect(res.user).toEqual(mockUser);
      expect(res.token).toBe('jwt-token-abc');
    });

    const req = httpTesting.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Login successful', token: 'jwt-token-abc', user: mockUser });

    expect(localStorage.getItem('token')).toBe('jwt-token-abc');
    expect(service.currentUser()).toEqual(mockUser);
    expect(service.isAuthenticated()).toBe(true);
  });

  it('should fetch me and update currentUser signal via GET /api/auth/me', () => {
    service.getMe().subscribe((res) => {
      expect(res.user).toEqual(mockUser);
    });

    const req = httpTesting.expectOne(`${environment.apiUrl}/auth/me`);
    expect(req.request.method).toBe('GET');
    req.flush({ user: mockUser });

    expect(service.currentUser()).toEqual(mockUser);
    expect(service.isAuthenticated()).toBe(true);
  });

  it('should remove token and reset currentUser when GET /api/auth/me fails', () => {
    localStorage.setItem('token', 'expired-token');
    service.currentUser.set(mockUser);

    service.getMe().subscribe({
      error: (err) => {
        expect(err.status).toBe(401);
      }
    });

    const req = httpTesting.expectOne(`${environment.apiUrl}/auth/me`);
    req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('should update profile via PUT /api/auth/profile with FormData', () => {
    const formData = new FormData();
    formData.append('firstname', 'Sarah');
    formData.append('lastname', 'Connor');

    const updatedUser: User = { ...mockUser, lastname: 'Connor' };

    service.updateProfile(formData).subscribe((res) => {
      expect(res.user?.lastname).toBe('Connor');
    });

    const req = httpTesting.expectOne(`${environment.apiUrl}/auth/profile`);
    expect(req.request.method).toBe('PUT');
    req.flush({ message: 'Profile updated', user: updatedUser });

    expect(service.currentUser()?.lastname).toBe('Connor');
  });

  it('should logout by removing token from localStorage and navigating to /login without calling backend endpoint', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    localStorage.setItem('token', 'active-token');
    service.currentUser.set(mockUser);
    expect(service.isAuthenticated()).toBe(true);

    service.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);

    // Assert that NO HTTP request was fired for logout
    httpTesting.expectNone(`${environment.apiUrl}/auth/logout`);
  });
});
