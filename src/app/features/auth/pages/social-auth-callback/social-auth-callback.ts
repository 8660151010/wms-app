import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import {
  isSocialAuthProvider,
  SocialAuthProvider
} from '../../../../core/config/social-auth.config';
import { AuthService } from '../../../../core/services/auth';
import { AuthSessionService } from '../../../../core/services/auth-session';

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-social-auth-callback',
  styleUrl: './social-auth-callback.scss',
  templateUrl: './social-auth-callback.html'
})
export class SocialAuthCallback implements OnInit {
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private authSession = inject(AuthSessionService);
  private router = inject(Router);

  loading = true;
  message = 'Completing sign in...';
  error = false;

  ngOnInit(): void {
    const providerParam = this.route.snapshot.paramMap.get('provider');
    if (!providerParam || !isSocialAuthProvider(providerParam)) {
      this.fail('Unsupported social sign-in provider.');
      return;
    }

    const provider: SocialAuthProvider = providerParam;
    const queryParams = this.route.snapshot.queryParamMap;
    const providerError = queryParams.get('error_description') ?? queryParams.get('error');
    if (providerError) {
      this.clearState(provider);
      this.fail(`Sign in with ${provider} was cancelled or denied.`);
      return;
    }

    const code = queryParams.get('code');
    const returnedState = queryParams.get('state');
    const expectedState = window.sessionStorage.getItem(
      `social-auth-state-${provider}`
    );
    this.clearState(provider);

    if (!code || !returnedState || !expectedState || returnedState !== expectedState) {
      this.fail('Social sign-in could not be verified. Please try again.');
      return;
    }

    const redirectUri =
      `${window.location.origin}/auth/callback/${provider}`;

    this.authService.completeSocialLogin(provider, code, redirectUri)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: response => {
          if (!response.success) {
            this.error = true;
            this.message = response.message || 'Social sign-in was not completed.';
            return;
          }

          if (!response.data?.accessToken) {
            this.error = true;
            this.message = 'Social sign-in did not return an access token.';
            return;
          }

          this.authSession.saveAccessToken(response.data.accessToken);
          this.message = 'Social sign-in completed successfully.';
          void this.router.navigateByUrl('/main');
        },
        error: () => {
          this.error = true;
          this.message =
            'Unable to complete social sign-in. Please try again later.';
        }
      });
  }

  private clearState(provider: SocialAuthProvider): void {
    window.sessionStorage.removeItem(`social-auth-state-${provider}`);
  }

  private fail(message: string): void {
    this.loading = false;
    this.error = true;
    this.message = message;
  }
}
