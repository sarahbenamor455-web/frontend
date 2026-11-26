import {
  Component,
  AfterViewInit,
  OnDestroy,
  inject,
  ElementRef,
  PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * LandingComponent - Aluma Public Homepage
 *
 * Standalone landing page demonstrating:
 * 1. Semantic HTML5, accessible landmarks, single h1
 * 2. Pure CSS 3D abstract blue orb visualization
 * 3. Reactive user session detection with Angular signals
 * 4. Lightweight scroll animation via native IntersectionObserver
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent implements AfterViewInit, OnDestroy {
  readonly authService = inject(AuthService);
  private readonly elementRef = inject(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);

  private scrollObserver: IntersectionObserver | null = null;

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initScrollAnimations();
    }
  }

  private initScrollAnimations(): void {
    if (!('IntersectionObserver' in window)) {
      return;
    }

    const options: IntersectionObserverInit = {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.15
    };

    this.scrollObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, options);

    const animatedElements = this.elementRef.nativeElement.querySelectorAll('.fade-in-on-scroll');
    animatedElements.forEach((el: Element) => {
      this.scrollObserver?.observe(el);
    });
  }

  ngOnDestroy(): void {
    if (this.scrollObserver) {
      this.scrollObserver.disconnect();
      this.scrollObserver = null;
    }
  }
}
