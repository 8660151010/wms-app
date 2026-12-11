import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { WmsErrorResponse } from '../models/loyalty.model';

@Injectable({ providedIn: 'root' })
export class GlobalErrorService {
  readonly message = signal('');
  readonly details = signal<string[]>([]);

  report(error: unknown): void {
    console.error(error);

    if (error instanceof HttpErrorResponse) {
      const body = this.errorBody(error.error);
      this.message.set(body?.message || this.httpMessage(error.status));
      this.details.set(
        body?.errors ? Object.values(body.errors).flat() : []
      );
      return;
    }

    this.message.set('An unexpected error occurred. Please try again.');
    this.details.set([]);
  }

  show(message: string): void {
    this.message.set(message);
    this.details.set([]);
  }

  clear(): void {
    this.message.set('');
    this.details.set([]);
  }

  private httpMessage(status: number): string {
    if (status === 0) return 'Unable to reach the server. Check your connection.';
    if (status === 401) return 'Sign-in failed or your session is no longer valid.';
    if (status === 403) return 'You do not have permission to do that.';
    if (status === 404) return 'The requested resource was not found.';
    if (status === 409) return 'This request conflicts with existing data.';
    if (status >= 500) return 'The server encountered an error. Please try again.';
    return 'The request could not be completed. Please try again.';
  }

  private errorBody(value: unknown): WmsErrorResponse | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }

    const body = value as Record<string, unknown>;
    return {
      success: false,
      statusCode: typeof body['statusCode'] === 'number' ? body['statusCode'] : 0,
      message: typeof body['message'] === 'string' ? body['message'] : '',
      data: null,
      traceId: typeof body['traceId'] === 'string' ? body['traceId'] : '',
      errors: this.validationErrors(body['errors'])
    };
  }

  private validationErrors(value: unknown): Record<string, string[]> | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }

    const errors: Record<string, string[]> = {};
    for (const [field, messages] of Object.entries(value)) {
      if (Array.isArray(messages)) {
        const validMessages = messages.filter(
          (message): message is string => typeof message === 'string'
        );
        if (validMessages.length) errors[field] = validMessages;
      }
    }

    return Object.keys(errors).length ? errors : null;
  }
}
