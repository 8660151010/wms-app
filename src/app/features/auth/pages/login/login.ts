import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../../../core/services/login.service';
import { finalize } from 'rxjs';
import { LoginRequestByUsername } from '../../../../core/models/login-request.model';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  standalone: true,
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);

  passwordVisible = false;
  loading = false;
  errorMessage = '';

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

    this.loginService.login(request)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response) => {
          if (!response.success || !response.data?.accessToken) {
            this.errorMessage = response.message || 'Unable to sign in. Please try again.';
            return;
          }

          this.loginService.saveAccessToken(response.data.accessToken);
          void this.router.navigateByUrl('/home');
        },
        error: () => {
          this.errorMessage =
            'Unable to sign in. Check your details or try again.';
        }
      });
  }
}
