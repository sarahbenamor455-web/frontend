import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerifiedBadgeComponent } from './verified-badge.component';

describe('VerifiedBadgeComponent', () => {
  let component: VerifiedBadgeComponent;
  let fixture: ComponentFixture<VerifiedBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifiedBadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(VerifiedBadgeComponent);
    component = fixture.componentInstance;
  });

  it('should render green "Verified" badge when isVerified is true', () => {
    fixture.componentRef.setInput('isVerified', true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const badge = element.querySelector('.badge-verified');
    expect(badge).toBeTruthy();
    expect(badge?.textContent).toContain('Verified');
    expect(element.querySelector('.badge-unverified')).toBeNull();
  });

  it('should render grey "Not verified" badge when isVerified is false and showUnverified is true', () => {
    fixture.componentRef.setInput('isVerified', false);
    fixture.componentRef.setInput('showUnverified', true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const badge = element.querySelector('.badge-unverified');
    expect(badge).toBeTruthy();
    expect(badge?.textContent).toContain('Not verified');
    expect(element.querySelector('.badge-verified')).toBeNull();
  });

  it('should render nothing when isVerified is false and showUnverified is false', () => {
    fixture.componentRef.setInput('isVerified', false);
    fixture.componentRef.setInput('showUnverified', false);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.badge')).toBeNull();
  });

  it('should apply small size class', () => {
    fixture.componentRef.setInput('isVerified', true);
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.badge-sm')).toBeTruthy();
  });

  it('should apply large size class', () => {
    fixture.componentRef.setInput('isVerified', true);
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.badge-lg')).toBeTruthy();
  });
});
