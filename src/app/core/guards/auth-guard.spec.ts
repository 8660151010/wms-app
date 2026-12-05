import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideRouter,
  Router,
  UrlTree
} from '@angular/router';
import { authGuard } from './auth-guard';
import { LoginService } from '../services/login.service';

describe('authGuard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient()]
    });
  });

  it('redirects an unauthenticated route to login', () => {
    const router = TestBed.inject(Router);
    const route = router.routerState.snapshot.root;
    const result = TestBed.runInInjectionContext(() =>
      authGuard(route, router.routerState.snapshot)
    );

    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('allows authenticated users through', () => {
    TestBed.inject(LoginService).saveAccessToken('access-token');
    const router = TestBed.inject(Router);
    const route = router.routerState.snapshot.root;

    expect(TestBed.runInInjectionContext(() =>
      authGuard(route, router.routerState.snapshot)
    )).toBe(true);
  });
});
