import {
  ApplicationConfig,
  APP_INITIALIZER,
  inject,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { AuthService } from './core/services/auth.service';

/**
 * Bootstrap Initializer:
 * Eagerly calls GET /api/auth/me before the first route resolves.
 * This populates the currentUser signal early so guards and components
 * can synchronously read the user's authentication state.
 */
function initializeApp() {
  const authService = inject(AuthService);
  return () =>
    firstValueFrom(authService.getMe()).catch(() => {
      // Unauthenticated start is normal for guests; ignore error
      return null;
    });
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled'
      })
    ),
    // Register HttpClient and the functional interceptor that adds withCredentials
    provideHttpClient(withInterceptors([authInterceptor])),
    // Session pre-loader
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      multi: true
    }
  ]
};
