import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from './api.service';
import { LoyaltyProgramService } from './loyalty-program.service';

describe('LoyaltyProgramService', () => {
  let service: LoyaltyProgramService;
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
    service = TestBed.inject(LoyaltyProgramService);
  });

  it('loads programs from the contract endpoint', () => {
    api.get.mockReturnValue(of([]));
    service.getPrograms().subscribe();

    expect(api.get).toHaveBeenCalledWith('/loyalty-programs');
  });

  it('uses the program detail and create endpoints', () => {
    api.get.mockReturnValue(of({ id: 3 }));
    api.post.mockReturnValue(of({ id: 3 }));

    service.getProgram(3).subscribe();
    service.createProgram({
      name: 'Standard Rewards',
      description: null,
      startDate: '2026-01-01T00:00:00Z',
      endDate: null,
      earningPointsPerCurrencyUnit: 0.1,
      minimumTransactionAmount: 100,
      minimumRedemptionPoints: 100,
      maximumRedemptionPoints: 10000,
      pointsExpiryDays: 365,
      status: 'Active'
    }).subscribe();

    expect(api.get).toHaveBeenCalledWith('/loyalty-programs/3');
    expect(api.post).toHaveBeenCalledWith('/loyalty-programs', expect.objectContaining({
      name: 'Standard Rewards'
    }));
  });

  it('uses the program ID in the update URL and body', () => {
    const program = {
      id: 3,
      name: 'Standard Rewards',
      description: null,
      startDate: '2026-01-01T00:00:00Z',
      endDate: null,
      earningPointsPerCurrencyUnit: 0.1,
      minimumTransactionAmount: 100,
      minimumRedemptionPoints: 100,
      maximumRedemptionPoints: 10000,
      pointsExpiryDays: 365,
      status: 'Active' as const
    };
    api.put.mockReturnValue(of(void 0));

    service.updateProgram(program).subscribe();

    expect(api.put).toHaveBeenCalledWith('/loyalty-programs/3', program);
  });
});
