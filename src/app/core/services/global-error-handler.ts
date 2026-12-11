import { ErrorHandler, Injectable } from '@angular/core';
import { GlobalErrorService } from './global-error.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private readonly errors: GlobalErrorService) {}

  handleError(error: unknown): void {
    this.errors.report(error);
  }
}
