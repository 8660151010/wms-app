import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  LoginRequestByUsername,
  LoginResponse
} from '../models/login-request.model';

const ACCESS_TOKEN_KEY = 'wms-access-token';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7130/api/auth';

  get accessToken(): string | null {
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  get isAuthenticated(): boolean {
    return Boolean(this.accessToken);
  }

  login(data: LoginRequestByUsername): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/token`, data);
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
