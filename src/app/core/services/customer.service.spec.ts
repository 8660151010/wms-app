import { HttpParams } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from './api.service';
import { CustomerService } from './customer.service';

describe('CustomerService', () => {
  let service: CustomerService;
  const api = {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn()
  };

  beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
    api.put.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: ApiService, useValue: api }]
    });
    service = TestBed.inject(CustomerService);
  });

  it('searches with the contract query parameters and trimmed term', () => {
    api.get.mockReturnValue(of([]));
    service.searchCustomers(' asha ', 2, 20).subscribe();

    const [endpoint, params] = api.get.mock.calls[0] as [string, HttpParams];
    expect(endpoint).toBe('/customers');
    expect(params.get('searchTerm')).toBe('asha');
    expect(params.get('pageNumber')).toBe('2');
    expect(params.get('pageSize')).toBe('20');
  });

  it('uses the customer detail and create endpoints', () => {
    api.get.mockReturnValue(of({ id: 5 }));
    api.post.mockReturnValue(of({ id: 5 }));

    service.getCustomer(5).subscribe();
    service.createCustomer({
      userId: null,
      firstName: 'Asha',
      lastName: 'Singh',
      email: null,
      mobile: null,
      dateOfBirth: null,
      membershipNumber: 'LOY-1001',
      membershipTierId: null,
      status: 'Active'
    }).subscribe();

    expect(api.get).toHaveBeenCalledWith('/customers/5');
    expect(api.post).toHaveBeenCalledWith('/customers', expect.objectContaining({
      membershipNumber: 'LOY-1001'
    }));
  });

  it('uses the customer ID in the update URL and body', () => {
    const customer = {
      id: 7,
      userId: null,
      firstName: 'Asha',
      lastName: 'Singh',
      email: null,
      mobile: null,
      dateOfBirth: null,
      membershipNumber: 'LOY-1001',
      membershipTierId: null,
      status: 'Active' as const
    };
    api.put.mockReturnValue(of(void 0));

    service.updateCustomer(customer).subscribe();

    expect(api.put).toHaveBeenCalledWith('/customers/7', customer);
  });
});
