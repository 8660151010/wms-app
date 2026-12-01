import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    window.localStorage.clear();
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('stores the access token and navigates to main after successful sign-in', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    component.loginForm.setValue({
      email: 'shopper@example.com',
      password: 'secure-password'
    });

    component.onSubmit();

    const request = httpTestingController.expectOne(
      'https://localhost:7130/api/auth/token'
    );
    expect(request.request.body).toEqual({
      username: 'shopper@example.com',
      password: 'secure-password'
    });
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

    expect(window.localStorage.getItem('wms-access-token')).toBe('access-token');
    expect(navigateSpy).toHaveBeenCalledWith('/main');
  });
});
