import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { authInterceptor } from './auth-interceptor';
import { AuthSessionService } from '../services/auth-session';
import { HttpClient } from '@angular/common/http';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('adds the stored access token as a bearer token', () => {
    TestBed.inject(AuthSessionService).saveAccessToken('access-token');

    http.get('/api/private').subscribe();

    const request = httpTestingController.expectOne('/api/private');
    expect(request.request.headers.get('Authorization')).toBe('Bearer access-token');
    request.flush({});
  });

  it('does not overwrite an existing authorization header', () => {
    TestBed.inject(AuthSessionService).saveAccessToken('stored-token');

    http.get('/api/private', {
      headers: { Authorization: 'Custom existing-token' }
    }).subscribe();

    const request = httpTestingController.expectOne('/api/private');
    expect(request.request.headers.get('Authorization')).toBe('Custom existing-token');
    request.flush({});
  });
});
