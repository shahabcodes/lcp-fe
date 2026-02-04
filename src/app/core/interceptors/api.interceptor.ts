import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * API Interceptor
 * - Adds authentication token to requests
 * - Handles common error responses
 * - Can be extended for real API integration
 */
export const apiInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Clone request and add auth header if token exists
  let authReq = req;
  const token = authService.getToken();

  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // Add common headers
  authReq = authReq.clone({
    setHeaders: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      switch (error.status) {
        case 401:
          // Unauthorized - redirect to login
          authService.logout();
          router.navigate(['/login'], {
            queryParams: { session: 'expired' },
          });
          break;

        case 403:
          // Forbidden - redirect to unauthorized page
          router.navigate(['/unauthorized']);
          break;

        case 404:
          // Not found - could show a toast or redirect
          console.error('Resource not found:', error.url);
          break;

        case 500:
          // Server error
          console.error('Server error:', error.message);
          break;

        default:
          console.error('HTTP error:', error);
      }

      return throwError(() => error);
    })
  );
};

/**
 * Loading Interceptor
 * - Shows/hides loading indicator during API calls
 */
export const loadingInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  // Could inject a loading service here to show/hide loading indicator
  // For now, just pass through
  return next(req);
};

/**
 * Retry Interceptor
 * - Retries failed requests (for transient errors)
 */
export const retryInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  // Could add retry logic here for specific error codes
  return next(req);
};
