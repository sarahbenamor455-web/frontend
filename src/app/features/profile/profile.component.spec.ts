import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { ProfileComponent } from './profile.component';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let authService: AuthService;

  const mockUser: User = {
    id: 1,
    firstname: 'Jane',
    lastname: 'Doe',
    email: 'jane.doe@university.edu',
    role: 'student',
    isVerified: true,
    profilepic: null,
    date_of_graduation: '2026-05-15'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        provideRouter([{ path: 'login', component: class {} }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    vi.spyOn(authService, 'getMe').mockImplementation(() => {
      authService.currentUser.set(mockUser);
      return of({ user: mockUser });
    });

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load the profile details', () => {
    expect(component).toBeTruthy();
    expect(component.isLoadingUser()).toBe(false);
    expect(component.currentUser()).toEqual(mockUser);
  });

  it('should display the role as text next to the verified badge in view mode', () => {
    const compiled: HTMLElement = fixture.nativeElement;
    const roleBadge = compiled.querySelector('.role-badge-text');
    expect(roleBadge).toBeTruthy();
    expect(roleBadge?.textContent).toContain('Student');

    expect(component.formatRole('alumni')).toBe('Alumni');
    expect(component.formatRole('student')).toBe('Student');
  });

  it('should not allow editing the role (role field is omitted from edit form)', () => {
    expect(component.editProfileForm.contains('role')).toBe(false);
    expect(component.editProfileForm.contains('firstname')).toBe(true);
    expect(component.editProfileForm.contains('lastname')).toBe(true);
  });

  it('should switch into edit mode and pre-populate name fields', () => {
    component.enableEditMode(mockUser);
    expect(component.isEditMode()).toBe(true);
    expect(component.editProfileForm.value.firstname).toBe('Jane');
    expect(component.editProfileForm.value.lastname).toBe('Doe');
  });

  it('should cancel edit mode properly', () => {
    component.enableEditMode(mockUser);
    expect(component.isEditMode()).toBe(true);
    component.cancelEditMode();
    expect(component.isEditMode()).toBe(false);
  });

  it('should reject non-PNG/JPEG/WEBP file types with clear error message', () => {
    component.enableEditMode(mockUser);

    const gifBlob = new Blob(['gif-data'], { type: 'image/gif' });
    const file = new File([gifBlob], 'avatar.gif', { type: 'image/gif' });

    const mockEvent = {
      target: {
        files: [file],
        value: 'avatar.gif'
      }
    } as any;

    component.onFileSelected(mockEvent);
    expect(component.imageError()).toBe('Only PNG, JPEG, and WEBP image files are allowed.');
  });

  it('should reject image files larger than 2 MB with clear error message', () => {
    component.enableEditMode(mockUser);

    const largeBlob = new Blob(['x'.repeat(2.5 * 1024 * 1024)], { type: 'image/png' });
    const file = new File([largeBlob], 'large.png', { type: 'image/png' });

    const mockEvent = {
      target: {
        files: [file],
        value: 'large.png'
      }
    } as any;

    component.onFileSelected(mockEvent);
    expect(component.imageError()).toBe('Image size must be less than 2 MB.');
  });

  it('should accept valid PNG/JPEG/WEBP files under 2 MB', () => {
    component.enableEditMode(mockUser);

    const validBlob = new Blob(['valid-image-bytes'], { type: 'image/webp' });
    const file = new File([validBlob], 'avatar.webp', { type: 'image/webp' });

    // Mock createObjectURL
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/test');

    const mockEvent = {
      target: {
        files: [file],
        value: 'avatar.webp'
      }
    } as any;

    component.onFileSelected(mockEvent);
    expect(component.imageError()).toBeNull();
    expect(component.livePreviewUrl()).toBe('blob:http://localhost/test');

    createUrlSpy.mockRestore();
  });

  it('should show "Cannot reach the server. Try again later." when profile save fails with status 0', () => {
    component.enableEditMode(mockUser);
    vi.spyOn(authService, 'updateProfile').mockReturnValue(throwError(() => ({ status: 0 })));

    component.onSaveProfile();
    expect(component.errorMessage()).toBe('Cannot reach the server. Try again later.');
  });

  it('should display backend message when profile save returns error with message', () => {
    component.enableEditMode(mockUser);
    vi.spyOn(authService, 'updateProfile').mockReturnValue(
      throwError(() => ({ status: 400, error: { message: 'First name is required' } }))
    );

    component.onSaveProfile();
    expect(component.errorMessage()).toBe('First name is required');
  });

  it('should render error card state instead of blank state when loadProfile fails with status 0', () => {
    authService.currentUser.set(null);
    vi.spyOn(authService, 'getMe').mockReturnValue(throwError(() => ({ status: 0 })));

    component.loadProfile();
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Cannot reach the server. Try again later.');
    const errorCard = fixture.nativeElement.querySelector('.error-card-state');
    expect(errorCard).toBeTruthy();
    expect(errorCard.textContent).toContain('Cannot reach the server. Try again later.');
  });

  it('should call authService.logout() when logout is clicked', () => {
    const logoutSpy = vi.spyOn(authService, 'logout');
    component.onLogout();
    expect(logoutSpy).toHaveBeenCalled();
  });
});
