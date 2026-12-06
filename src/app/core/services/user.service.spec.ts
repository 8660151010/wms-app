import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { UserService } from './user.service';
import { ApiService } from './api.service';
import { HttpParams } from '@angular/common/http';

describe('UserService', () => {
  let service: UserService;
  let apiGet: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    apiGet = vi.fn();
    TestBed.configureTestingModule({
      providers: [{
        provide: ApiService,
        useValue: { get: apiGet }
      }]
    });
    service = TestBed.inject(UserService);
  });

  it('returns a direct array of users from the API', () => {
    const users = [{ id: 1, username: 'test-user' }];
    apiGet.mockReturnValue(of(users));

    service.getUsers().subscribe(response => {
      expect(response).toEqual(users);
    });
  });

  it('unwraps users from the API data envelope', () => {
    const users = [{ id: 1, username: 'test-user' }];
    apiGet.mockReturnValue(of({ data: users }));

    service.getUsers().subscribe(response => {
      expect(response).toEqual(users);
    });
  });

  it('uses the paginated search endpoint without a term when search is empty', () => {
    const users = [{ id: 1, username: 'test-user' }];
    apiGet.mockReturnValue(of(users));

    service.getSearchUsers('', 1, 10).subscribe(response => {
      expect(response.items).toEqual(users);
      expect(response.pageNumber).toBe(1);
      expect(response.pageSize).toBe(10);
    });

    const [endpoint, params] = apiGet.mock.calls[0] as [string, HttpParams];
    expect(endpoint).toBe('/users/search');
    expect(params.get('pageNumber')).toBe('1');
    expect(params.get('pageSize')).toBe('10');
    expect(params.has('searchTerm')).toBe(false);
  });

  it('includes the term in the paginated search request', () => {
    apiGet.mockReturnValue(of([]));

    service.getSearchUsers('test user', 2, 25).subscribe();

    const [, params] = apiGet.mock.calls[0] as [string, HttpParams];
    expect(params.get('searchTerm')).toBe('test user');
    expect(params.get('pageNumber')).toBe('2');
    expect(params.get('pageSize')).toBe('25');
  });

  it('preserves pagination metadata from the API response', () => {
    const response = {
      items: [{ id: 1, username: 'test-user' }],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 14,
      totalPages: 2,
      hasPreviousPage: false,
      hasNextPage: true
    };
    apiGet.mockReturnValue(of(response));

    service.getSearchUsers('', 1, 10).subscribe(result => {
      expect(result).toEqual(response);
    });
  });
});
