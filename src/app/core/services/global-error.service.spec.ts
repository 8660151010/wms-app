import { HttpErrorResponse } from '@angular/common/http';
import { GlobalErrorService } from './global-error.service';
import { afterEach, vi } from 'vitest';

describe('GlobalErrorService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows backend validation details from the WMS error response', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const service = new GlobalErrorService();

    service.report(new HttpErrorResponse({
      status: 400,
      error: {
        success: false,
        statusCode: 400,
        message: 'Validation failed.',
        data: null,
        traceId: 'trace',
        errors: { MembershipNumber: ['Membership number already exists.'] }
      }
    }));

    expect(service.message()).toBe('Validation failed.');
    expect(service.details()).toEqual(['Membership number already exists.']);
  });
});
