import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { AuthService } from './auth';

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('posts the authorization code to the provider callback endpoint', () => {
    const code = 'provider-auth-code';
    const redirectUri = 'http://localhost:4200/auth/callback/google';

    service.completeSocialLogin('google', code, redirectUri).subscribe();

    const request = httpTestingController.expectOne(
      'https://localhost:7130/api/auth/google/callback'
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ code, redirectUri });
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
});
