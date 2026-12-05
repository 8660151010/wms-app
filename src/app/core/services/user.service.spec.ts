import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { UserService } from './user.service';
import { ApiService } from './api.service';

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
});
