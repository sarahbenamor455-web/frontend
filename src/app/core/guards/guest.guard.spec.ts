import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Observable, firstValueFrom, of, throwError } from 'rxjs';
import { guestGuard } from './guest.guard';
import { AuthService } from '../services/auth.service';

describe('guestGuard', () => {
  let authServiceSpy: any;
  let routerSpy: any;

  beforeEach(() => {
    localStorage.clear();

    authServiceSpy = {
      getToken: vi.fn(),
      currentUser: vi.fn(),
      getMe: vi.fn(),
      removeToken: vi.fn()
    };
    routerSpy = {
      createUrlTree: vi.fn().mockImplementation((commands) => ({ path: commands }))
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should allow access to guests when no token exists in localStorage', () => {
    authServiceSpy.getToken.mockReturnValue(null);

    const guardResult = TestBed.runInInjectionContext(() => guestGuard({} as any, {} as any));

    expect(guardResult).toBe(true);
  });

  it('should redirect logged-in user to /profile immediately when currentUser is already loaded', () => {
    authServiceSpy.getToken.mockReturnValue('valid-token');
    authServiceSpy.currentUser.mockReturnValue({ id: 1, firstname: 'Jane' });

    const guardResult = TestBed.runInInjectionContext(() => guestGuard({} as any, {} as any));

    expect(guardResult).toEqual({ path: ['/profile'] });
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/profile']);
  });

  it('should redirect to /profile when token exists and getMe succeeds', async () => {
    authServiceSpy.getToken.mockReturnValue('valid-token');
    authServiceSpy.currentUser.mockReturnValue(null);
    authServiceSpy.getMe.mockReturnValue(of({ user: { id: 1, firstname: 'Jane' } }));

    const guardResult = TestBed.runInInjectionContext(() => guestGuard({} as any, {} as any)) as Observable<any>;
    const redirect = await firstValueFrom(guardResult);

    expect(redirect).toEqual({ path: ['/profile'] });
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/profile']);
  });

  it('should remove invalid token and allow guest access when getMe returns 401', async () => {
    authServiceSpy.getToken.mockReturnValue('expired-token');
    authServiceSpy.currentUser.mockReturnValue(null);
    authServiceSpy.currentUser.set = vi.fn();
    authServiceSpy.getMe.mockReturnValue(throwError(() => new Error('401 Unauthorized')));

    const guardResult = TestBed.runInInjectionContext(() => guestGuard({} as any, {} as any)) as Observable<any>;
    const allowed = await firstValueFrom(guardResult);

    expect(authServiceSpy.removeToken).toHaveBeenCalled();
    expect(allowed).toBe(true);
  });
});
