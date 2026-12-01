import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { AuthSessionService } from '../../../../core/services/auth-session';
import { finalize } from 'rxjs';
import { LoginRequestByUsername } from '../../../../core/models/login-request.model';
import {
  SocialAuthProvider,
  socialAuthProviders
} from '../../../../core/config/social-auth.config';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  standalone: true,
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private authSession = inject(AuthSessionService);
  private router = inject(Router);

  passwordVisible = false;
  loading = false;
  errorMessage = '';
  socialErrorMessage = '';

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  onSubmit(): void {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    const request: LoginRequestByUsername = {
      username: this.loginForm.controls.email.value,
      password: this.loginForm.controls.password.value
    };

    this.authService.login(request)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response) => {
          if (!response.success || !response.data?.accessToken) {
            this.errorMessage = response.message || 'Unable to sign in. Please try again.';
            return;
          }

          this.authSession.saveAccessToken(response.data.accessToken);
          void this.router.navigateByUrl('/main');
        },
        error: () => {
          this.errorMessage =
            'Unable to sign in. Check your details or try again.';
        }
      });
  }

  signInWith(provider: SocialAuthProvider): void {
    this.socialErrorMessage = '';

    const config = socialAuthProviders[provider];
    if (config.clientId.startsWith('YOUR_')) {
      this.socialErrorMessage =
        `Replace the ${provider} client ID in social-auth.config.ts before using social sign-in.`;
      return;
    }

    const state = this.createState();
    const redirectUri =
      `${window.location.origin}/auth/callback/${provider}`;
    window.sessionStorage.setItem(`social-auth-state-${provider}`, state);

    const authorizationUrl = new URL(config.authorizationUrl);
    authorizationUrl.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: config.scope,
      state
    }).toString();

    if (provider === 'outlook') {
      authorizationUrl.searchParams.set('response_mode', 'query');
    }

    window.location.assign(authorizationUrl.toString());
  }

  private createState(): string {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  signInWithGoogle(): void {
    this.signInWith('google');
  }

  signInWithFacebook(): void {
    this.signInWith('facebook');
  }

  signInWithInstagram(): void {
    this.signInWith('instagram');
  }

  signInWithOutlook(): void {
    this.signInWith('outlook');
  }
}
