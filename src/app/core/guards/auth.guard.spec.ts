import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Observable, firstValueFrom, of, throwError } from 'rxjs';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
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

  it('should redirect to /login immediately when no token exists', () => {
    authServiceSpy.getToken.mockReturnValue(null);

    const guardResult = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    expect(guardResult).toEqual({ path: ['/login'] });
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/login']);
  });

  it('should allow access immediately when token exists and currentUser is already loaded', () => {
    authServiceSpy.getToken.mockReturnValue('valid-token');
    authServiceSpy.currentUser.mockReturnValue({ id: 1, firstname: 'Jane' });

    const guardResult = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    expect(guardResult).toBe(true);
  });

  it('should verify with getMe() and allow access when token exists and getMe succeeds', async () => {
    authServiceSpy.getToken.mockReturnValue('valid-token');
    authServiceSpy.currentUser.mockReturnValue(null);
    authServiceSpy.getMe.mockReturnValue(of({ user: { id: 1, firstname: 'Jane' } }));

    const guardResult = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any)) as Observable<any>;
    const allowed = await firstValueFrom(guardResult);

    expect(allowed).toBe(true);
  });

  it('should remove token and redirect to /login when getMe returns 401', async () => {
    authServiceSpy.getToken.mockReturnValue('invalid-token');
    authServiceSpy.currentUser.mockReturnValue(null);
    authServiceSpy.currentUser.set = vi.fn();
    authServiceSpy.getMe.mockReturnValue(throwError(() => new Error('401 Unauthorized')));

    const guardResult = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any)) as Observable<any>;
    const redirect = await firstValueFrom(guardResult);

    expect(authServiceSpy.removeToken).toHaveBeenCalled();
    expect(redirect).toEqual({ path: ['/login'] });
    expect(routerSpy.createUrlTree).toHaveBeenCalledWith(['/login']);
  });
});
