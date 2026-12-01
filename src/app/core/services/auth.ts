
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  LoginRequest,
  LoginRequestByUsername,
  LoginResponse
} from '../models/login-request.model';
import { SocialAuthProvider } from '../config/social-auth.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7130/api/auth';

  login(data: LoginRequestByUsername): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/token`,
      data
    );
  }

  completeSocialLogin(
    provider: SocialAuthProvider,
    code: string,
    redirectUri: string
  ): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/${provider}/callback`,
      { code, redirectUri }
    );
  }
}
