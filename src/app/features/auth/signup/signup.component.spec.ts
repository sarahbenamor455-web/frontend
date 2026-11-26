import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { SignupComponent } from './signup.component';
import { AuthService } from '../../../core/services/auth.service';

describe('SignupComponent', () => {
  let component: SignupComponent;
  let fixture: ComponentFixture<SignupComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignupComponent],
      providers: [
        provideRouter([{ path: 'login', component: class {} }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(SignupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the signup component and form', () => {
    expect(component).toBeTruthy();
    expect(component.signupForm).toBeDefined();
    expect(component.signupForm.valid).toBe(false);
  });

  it('should include role field defaulting to "student" and be required', () => {
    const roleControl = component.signupForm.get('role');
    expect(roleControl).toBeDefined();
    expect(roleControl?.value).toBe('student');

    roleControl?.setValue('');
    expect(roleControl?.hasError('required')).toBe(true);

    roleControl?.setValue('alumni');
    expect(roleControl?.valid).toBe(true);
  });

  it('should submit registration with chosen role (alumni)', () => {
    const registerSpy = vi.spyOn(authService, 'register').mockReturnValue(of({ message: 'Account created' }));

    component.signupForm.patchValue({
      firstname: 'Alex',
      lastname: 'Morgan',
      role: 'alumni',
      email: 'alex@mit.edu',
      password: 'password123',
      confirmPassword: 'password123',
      date_of_graduation: '2024-05-20'
    });

    component.onSubmit();

    expect(registerSpy).toHaveBeenCalledWith({
      firstname: 'Alex',
      lastname: 'Morgan',
      role: 'alumni',
      email: 'alex@mit.edu',
      password: 'password123',
      date_of_graduation: '2024-05-20'
    });
  });

  it('should invalidate emails that do not end with .edu or .edu.tn', () => {
    const emailControl = component.signupForm.get('email');

    emailControl?.setValue('john@gmail.com');
    expect(emailControl?.hasError('eduEmailRequired')).toBe(true);

    emailControl?.setValue('student@yahoo.fr');
    expect(emailControl?.hasError('eduEmailRequired')).toBe(true);

    emailControl?.setValue('student@mit.edu');
    expect(emailControl?.hasError('eduEmailRequired')).toBe(false);

    emailControl?.setValue('student@insat.edu.tn');
    expect(emailControl?.hasError('eduEmailRequired')).toBe(false);
  });

  it('should invalidate passwords shorter than 6 characters', () => {
    const passwordControl = component.signupForm.get('password');
    passwordControl?.setValue('12345');
    expect(passwordControl?.hasError('minlength')).toBe(true);

    passwordControl?.setValue('123456');
    expect(passwordControl?.hasError('minlength')).toBe(false);
  });

  it('should invalidate when password and confirmPassword do not match', () => {
    component.signupForm.patchValue({
      firstname: 'John',
      lastname: 'Doe',
      email: 'john.doe@harvard.edu',
      password: 'secretPassword1',
      confirmPassword: 'secretPassword2'
    });

    expect(component.signupForm.hasError('passwordMismatch')).toBe(true);

    component.signupForm.patchValue({
      confirmPassword: 'secretPassword1'
    });

    expect(component.signupForm.hasError('passwordMismatch')).toBe(false);
    expect(component.signupForm.valid).toBe(true);
  });

  it('should show "Cannot reach the server. Try again later." when status is 0', () => {
    vi.spyOn(authService, 'register').mockReturnValue(throwError(() => ({ status: 0 })));

    component.signupForm.patchValue({
      firstname: 'John',
      lastname: 'Doe',
      role: 'student',
      email: 'john.doe@harvard.edu',
      password: 'password123',
      confirmPassword: 'password123'
    });

    component.onSubmit();
    expect(component.serverErrorMessage()).toBe('Cannot reach the server. Try again later.');
  });

  it('should display backend message when error response has a message', () => {
    vi.spyOn(authService, 'register').mockReturnValue(
      throwError(() => ({ status: 400, error: { message: 'A .edu email is required' } }))
    );

    component.signupForm.patchValue({
      firstname: 'John',
      lastname: 'Doe',
      role: 'student',
      email: 'john.doe@harvard.edu',
      password: 'password123',
      confirmPassword: 'password123'
    });

    component.onSubmit();
    expect(component.serverErrorMessage()).toBe('A .edu email is required');
  });
});
