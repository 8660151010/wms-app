import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { LoginService } from './login.service';

describe('LoginService', () => {
  let service: LoginService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LoginService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    window.localStorage.clear();
  });

  it('posts credentials to the token endpoint', () => {
    const credentials = { username: 'user@example.com', password: 'password' };
    service.login(credentials).subscribe();

    const request = httpTestingController.expectOne('https://localhost:7130/api/auth/token');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(credentials);
    request.flush({
      success: true,
      statusCode: 200,
      message: 'Signed in',
      data: {
        accessToken: 'access-token',
        tokenType: 'Bearer',
        expiresIn: 3600,
        refreshToken: 'refresh-token'
      },
      traceId: 'trace',
      errors: null
    });
  });

  it('stores, reads, and clears the access token', () => {
    service.saveAccessToken('access-token');
    expect(service.accessToken).toBe('access-token');
    expect(service.isAuthenticated).toBe(true);

    service.clear();
    expect(service.accessToken).toBeNull();
    expect(service.isAuthenticated).toBe(false);
  });
});
