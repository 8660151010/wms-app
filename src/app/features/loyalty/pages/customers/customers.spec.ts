import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { CustomerService } from '../../../../core/services/customer.service';
import { Customers } from './customers';

describe('Customers', () => {
  let fixture: ComponentFixture<Customers>;
  const customerService = {
    searchCustomers: vi.fn(() => of([])),
    createCustomer: vi.fn(() => of({ id: 4 })),
    updateCustomer: vi.fn(() => of(void 0)),
    getCustomer: vi.fn()
  };

  beforeEach(async () => {
    customerService.searchCustomers.mockReset();
    customerService.searchCustomers.mockReturnValue(of([]));
    customerService.createCustomer.mockReset();
    customerService.createCustomer.mockReturnValue(of({ id: 4 }));
    customerService.updateCustomer.mockReset();
    customerService.getCustomer.mockReset();

    await TestBed.configureTestingModule({
      imports: [Customers],
      providers: [{ provide: CustomerService, useValue: customerService }]
    }).compileComponents();

    fixture = TestBed.createComponent(Customers);
    fixture.detectChanges();
  });

  it('validates required names, membership number, and optional email format', () => {
    const page = fixture.componentInstance;
    page.startAdd();
    expect(page.form.invalid).toBe(true);

    page.form.patchValue({
      firstName: 'Asha',
      lastName: 'Singh',
      membershipNumber: 'LOY-1001',
      email: 'not-an-email'
    });

    expect(page.form.controls.email.invalid).toBe(true);
    expect(customerService.searchCustomers).toHaveBeenCalledWith('', 1, 20);
  });

  it('sends a typed customer create request with blank optional values as null', () => {
    const page = fixture.componentInstance;
    page.startAdd();
    page.form.patchValue({
      firstName: ' Asha ',
      lastName: ' Singh ',
      membershipNumber: ' LOY-1001 '
    });

    page.saveCustomer();

    expect(customerService.createCustomer).toHaveBeenCalledWith({
      userId: null,
      firstName: 'Asha',
      lastName: 'Singh',
      email: null,
      mobile: null,
      dateOfBirth: null,
      membershipNumber: 'LOY-1001',
      membershipTierId: null,
      status: 'Active'
    });
    expect(page.notice()).toBe('Customer created.');
  });
});
