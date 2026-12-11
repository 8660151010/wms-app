import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GlobalErrorService {
  readonly message = signal('');

  report(error: unknown): void {
    console.error(error);

    if (error instanceof HttpErrorResponse) {
      this.message.set(this.httpMessage(error.status));
      return;
    }

    this.message.set('An unexpected error occurred. Please try again.');
  }

  show(message: string): void {
    this.message.set(message);
  }

  clear(): void {
    this.message.set('');
  }

  private httpMessage(status: number): string {
    if (status === 0) return 'Unable to reach the server. Check your connection.';
    if (status === 401) return 'Sign-in failed or your session is no longer valid.';
    if (status === 403) return 'You do not have permission to do that.';
    if (status === 404) return 'The requested resource was not found.';
    if (status >= 500) return 'The server encountered an error. Please try again.';
    return 'The request could not be completed. Please try again.';
  }
}
