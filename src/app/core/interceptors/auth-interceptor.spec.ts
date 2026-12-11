import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { authInterceptor } from './auth-interceptor';
import { LoginService } from '../services/login.service';
import { HttpClient } from '@angular/common/http';
import { GlobalErrorService } from '../services/global-error.service';
import { vi } from 'vitest';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTestingController: HttpTestingController;
  const navigateByUrl = vi.fn();

  beforeEach(() => {
    window.localStorage.clear();
    navigateByUrl.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: { navigateByUrl } }
      ]
    });
    http = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('adds the stored access token as a bearer token', () => {
    TestBed.inject(LoginService).saveAccessToken('access-token');

    http.get('/api/private').subscribe();

    const request = httpTestingController.expectOne('/api/private');
    expect(request.request.headers.get('Authorization')).toBe('Bearer access-token');
    request.flush({});
  });

  it('does not overwrite an existing authorization header', () => {
    TestBed.inject(LoginService).saveAccessToken('stored-token');

    http.get('/api/private', {
      headers: { Authorization: 'Custom existing-token' }
    }).subscribe();

    const request = httpTestingController.expectOne('/api/private');
    expect(request.request.headers.get('Authorization')).toBe('Custom existing-token');
    request.flush({});
  });

  it('clears an expired token and redirects to login', () => {
    const login = TestBed.inject(LoginService);
    const errors = TestBed.inject(GlobalErrorService);
    login.saveAccessToken('expired-token');

    http.get('/api/private').subscribe();

    httpTestingController.expectOne('/api/private').flush(
      {},
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(login.accessToken).toBeNull();
    expect(navigateByUrl).toHaveBeenCalledWith('/login');
    expect(errors.message()).toContain('session has expired');
  });
});
