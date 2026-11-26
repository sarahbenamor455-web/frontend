import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { LandingComponent } from './landing.component';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

describe('LandingComponent', () => {
  let component: LandingComponent;
  let fixture: ComponentFixture<LandingComponent>;
  let mockAuthService: {
    currentUser: ReturnType<typeof signal<User | null>>;
  };

  const dummyUser: User = {
    id: 1,
    firstname: 'Alex',
    lastname: 'Morgan',
    email: 'alex@university.edu',
    role: 'alumni',
    isVerified: true
  };

  beforeEach(async () => {
    mockAuthService = {
      currentUser: signal<User | null>(null)
    };

    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LandingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  it('should create the landing component successfully', () => {
    expect(component).toBeTruthy();
  });

  it('should render exactly one h1 with the headline "Learn from those who walked your path."', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const h1Elements = compiled.querySelectorAll('h1');
    expect(h1Elements.length).toBe(1);
    expect(h1Elements[0].textContent?.trim()).toBe('Learn from those who walked your path.');
  });

  it('should render the subtitle about career guidance and portfolio reviews', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const subtitle = compiled.querySelector('.hero-subtitle');
    expect(subtitle?.textContent).toContain('career guidance, resume feedback, and portfolio reviews');
  });

  it('should display guest CTAs "Get started" (/signup) and "Log in" (/login) when logged out', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const heroActions = compiled.querySelector('.hero-actions');
    expect(heroActions).toBeTruthy();

    const links = heroActions?.querySelectorAll('a');
    expect(links?.length).toBe(2);

    const getStartedLink = heroActions?.querySelector('a[href="/signup"]');
    expect(getStartedLink).toBeTruthy();
    expect(getStartedLink?.textContent).toContain('Get started');

    const logInLink = heroActions?.querySelector('a[href="/login"]');
    expect(logInLink).toBeTruthy();
    expect(logInLink?.textContent).toContain('Log in');
  });

  it('should display "Go to my profile" (/profile) when user is authenticated', () => {
    mockAuthService.currentUser.set(dummyUser);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const heroActions = compiled.querySelector('.hero-actions');
    const profileLink = heroActions?.querySelector('a[href="/profile"]');
    expect(profileLink).toBeTruthy();
    expect(profileLink?.textContent).toContain('Go to my profile');
  });

  it('should render the mock profile card illustration with avatar and verified badge', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const mockCard = compiled.querySelector('.mock-card');
    expect(mockCard).toBeTruthy();

    const avatarSvg = mockCard?.querySelector('.mock-avatar-svg');
    expect(avatarSvg).toBeTruthy();

    const verifiedBadge = mockCard?.querySelector('app-verified-badge');
    expect(verifiedBadge).toBeTruthy();

    const tags = mockCard?.querySelectorAll('.mock-tag');
    expect(tags?.length).toBeGreaterThanOrEqual(3);
  });

  it('should render the 3 How It Works steps with numbers and text', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const stepsSection = compiled.querySelector('#how-it-works');
    expect(stepsSection).toBeTruthy();

    const stepCards = stepsSection?.querySelectorAll('.step-card');
    expect(stepCards?.length).toBe(3);

    const stepTexts = Array.from(stepCards || []).map((card) => card.textContent);
    expect(stepTexts[0]).toContain('Sign up with your university .edu email');
    expect(stepTexts[1]).toContain('Find a mentor or define what you offer');
    expect(stepTexts[2]).toContain('Connect and grow with private shared notes');
  });

  it('should render the 5 Features cards with icons and descriptions', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const featuresSection = compiled.querySelector('#features');
    expect(featuresSection).toBeTruthy();

    const featureCards = featuresSection?.querySelectorAll('.feature-card');
    expect(featureCards?.length).toBe(5);

    const featureHeadings = Array.from(featureCards || []).map(
      (card) => card.querySelector('.feature-title')?.textContent?.trim()
    );

    expect(featureHeadings).toContain('Verified profiles');
    expect(featureHeadings).toContain('Mentorship types');
    expect(featureHeadings).toContain('Connect requests');
    expect(featureHeadings).toContain('Private meeting notes');
    expect(featureHeadings).toContain('Advanced search');
  });

  it('should render the two columns for students and alumni with proper CTAs', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const audiencesSection = compiled.querySelector('#audiences');
    expect(audiencesSection).toBeTruthy();

    const studentCol = audiencesSection?.querySelector('.student-column');
    expect(studentCol?.textContent).toContain('For students');
    expect(studentCol?.textContent).toContain('CV and portfolio');
    expect(studentCol?.querySelector('a[href="/signup"]')).toBeTruthy();

    const alumniCol = audiencesSection?.querySelector('.alumni-column');
    expect(alumniCol?.textContent).toContain('For alumni');
    expect(alumniCol?.textContent).toContain('Share your experience');
    expect(alumniCol?.textContent).toContain('Choose what you offer and when');
    expect(alumniCol?.querySelector('a[href="/signup"]')).toBeTruthy();
  });

  it('should render the final CTA banner with text "Ready to join the network?" and button to /signup', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const ctaBanner = compiled.querySelector('.cta-banner');
    expect(ctaBanner).toBeTruthy();

    const ctaTitle = ctaBanner?.querySelector('#cta-title');
    expect(ctaTitle?.textContent?.trim()).toBe('Ready to join the network?');

    const ctaBtn = ctaBanner?.querySelector('a[href="/signup"]');
    expect(ctaBtn).toBeTruthy();
    expect(ctaBtn?.textContent).toContain('Create my account');
  });

  it('should render the semantic footer with project name, navigation links, and university note', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const footer = compiled.querySelector('footer.landing-footer');
    expect(footer).toBeTruthy();
    expect(footer?.getAttribute('role')).toBe('contentinfo');

    expect(footer?.textContent).toContain('Alumni Mentorship Network');
    expect(footer?.textContent).toContain('University project, 2026');

    const homeLink = footer?.querySelector('a[href="/"]');
    const loginLink = footer?.querySelector('a[href="/login"]');
    const signupLink = footer?.querySelector('a[href="/signup"]');

    expect(homeLink).toBeTruthy();
    expect(loginLink).toBeTruthy();
    expect(signupLink).toBeTruthy();
  });
});
