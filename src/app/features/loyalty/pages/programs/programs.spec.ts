import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { LoyaltyProgramService } from '../../../../core/services/loyalty-program.service';
import { Programs } from './programs';

describe('Programs', () => {
  let fixture: ComponentFixture<Programs>;
  const programService = {
    getPrograms: vi.fn(() => of([])),
    createProgram: vi.fn(() => of({ id: 2 })),
    updateProgram: vi.fn(() => of(void 0)),
    getProgram: vi.fn()
  };

  beforeEach(async () => {
    programService.getPrograms.mockReset();
    programService.getPrograms.mockReturnValue(of([]));
    programService.createProgram.mockReset();
    programService.createProgram.mockReturnValue(of({ id: 2 }));
    programService.updateProgram.mockReset();
    programService.getProgram.mockReset();

    await TestBed.configureTestingModule({
      imports: [Programs],
      providers: [{ provide: LoyaltyProgramService, useValue: programService }]
    }).compileComponents();

    fixture = TestBed.createComponent(Programs);
    fixture.detectChanges();
  });

  it('validates date order and the maximum redemption limit', () => {
    const page = fixture.componentInstance;
    page.startAdd();
    page.form.patchValue({
      name: 'Standard Rewards',
      startDate: '2026-02-01T00:00',
      endDate: '2026-01-01T00:00',
      earningPointsPerCurrencyUnit: 0.1,
      minimumTransactionAmount: 100,
      minimumRedemptionPoints: 100,
      maximumRedemptionPoints: 50,
      pointsExpiryDays: 365
    });

    expect(page.form.hasError('endDateAfterStartDate')).toBe(true);
    expect(page.form.hasError('maximumBelowMinimum')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('serializes program dates as UTC for the API', () => {
    const page = fixture.componentInstance;
    page.startAdd();
    page.form.patchValue({
      name: 'Standard Rewards',
      startDate: '2026-01-01T10:00',
      endDate: '',
      earningPointsPerCurrencyUnit: 0.1,
      minimumTransactionAmount: 100,
      minimumRedemptionPoints: 100,
      maximumRedemptionPoints: null,
      pointsExpiryDays: 365
    });

    page.saveProgram();

    expect(programService.createProgram).toHaveBeenCalledWith({
      name: 'Standard Rewards',
      description: null,
      startDate: new Date('2026-01-01T10:00').toISOString(),
      endDate: null,
      earningPointsPerCurrencyUnit: 0.1,
      minimumTransactionAmount: 100,
      minimumRedemptionPoints: 100,
      maximumRedemptionPoints: null,
      pointsExpiryDays: 365,
      status: 'Active'
    });
  });
});
