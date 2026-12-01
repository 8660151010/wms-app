import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  UrlTree
} from '@angular/router';
import { authGuard, authMatchGuard } from './auth-guard';
import { AuthSessionService } from '../services/auth-session';

describe('authGuard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])]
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

  it('prevents an unauthenticated user from matching a lazy route', () => {
    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() =>
      authMatchGuard({ path: 'home' }, [], router.routerState.snapshot.root)
    );

    expect(result instanceof UrlTree).toBe(true);
  });

  it('allows authenticated users through both guards', () => {
    TestBed.inject(AuthSessionService).saveAccessToken('access-token');
    const router = TestBed.inject(Router);
    const route = router.routerState.snapshot.root;

    expect(TestBed.runInInjectionContext(() =>
      authGuard(route, router.routerState.snapshot)
    )).toBe(true);
    expect(TestBed.runInInjectionContext(() =>
      authMatchGuard({ path: 'home' }, [], router.routerState.snapshot.root)
    )).toBe(true);
  });
});
