import { Injectable } from '@angular/core';

const ACCESS_TOKEN_KEY = 'wms-access-token';

@Injectable({
  providedIn: 'root'
})
export class AuthSessionService {
  get accessToken(): string | null {
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  get isAuthenticated(): boolean {
    return Boolean(this.accessToken);
  }

  saveAccessToken(token: string): void {
    if (!token.trim()) {
      throw new Error('An access token is required to start an authenticated session.');
    }

    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  clear(): void {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}
