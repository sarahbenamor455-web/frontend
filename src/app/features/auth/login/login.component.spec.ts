import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([{ path: 'profile', component: class {} }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the login component', () => {
    expect(component).toBeTruthy();
    expect(component.loginForm.valid).toBe(false);
  });

  it('should validate email and password inputs', () => {
    const emailControl = component.loginForm.get('email');
    const passwordControl = component.loginForm.get('password');

    emailControl?.setValue('');
    passwordControl?.setValue('');
    expect(component.loginForm.valid).toBe(false);

    emailControl?.setValue('invalid-email');
    passwordControl?.setValue('pass123');
    expect(emailControl?.hasError('email')).toBe(true);
    expect(component.loginForm.valid).toBe(false);

    emailControl?.setValue('user@university.edu');
    expect(component.loginForm.valid).toBe(true);
  });

  it('should show "Cannot reach the server. Try again later." when status is 0', () => {
    vi.spyOn(authService, 'login').mockReturnValue(throwError(() => ({ status: 0 })));

    component.loginForm.patchValue({
      email: 'user@university.edu',
      password: 'password123'
    });

    component.onSubmit();
    expect(component.serverErrorMessage()).toBe('Cannot reach the server. Try again later.');
  });

  it('should show "Invalid email or password." on 401 response', () => {
    vi.spyOn(authService, 'login').mockReturnValue(
      throwError(() => ({ status: 401, error: { message: 'Invalid email or password' } }))
    );

    component.loginForm.patchValue({
      email: 'user@university.edu',
      password: 'wrongpassword'
    });

    component.onSubmit();
    expect(component.serverErrorMessage()).toBe('Invalid email or password');
  });

  it('should display backend message field when present on error', () => {
    vi.spyOn(authService, 'login').mockReturnValue(
      throwError(() => ({ status: 400, error: { message: 'Email and password are required' } }))
    );

    component.loginForm.patchValue({
      email: 'user@university.edu',
      password: 'password123'
    });

    component.onSubmit();
    expect(component.serverErrorMessage()).toBe('Email and password are required');
  });
});
