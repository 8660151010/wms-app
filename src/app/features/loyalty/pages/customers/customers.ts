import { CommonModule } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  debounceTime,
  distinctUntilChanged,
  finalize,
  merge,
  Observable,
  Subject,
  switchMap,
  tap
} from 'rxjs';
import { Customer, CustomerStatus } from '../../../../core/models/loyalty.model';
import { CustomerService } from '../../../../core/services/customer.service';
import {
  ExportColumn,
  ExportService
} from '../../../../core/services/export.service';
import { LoadingOverlay } from '../../../../shared/components/loading-overlay/loading-overlay';

const requiredText = (control: AbstractControl): { required: true } | null =>
  typeof control.value === 'string' && !control.value.trim()
    ? { required: true }
    : null;

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingOverlay],
  templateUrl: './customers.html',
  styleUrl: './customers.scss'
})
export class Customers {
  private readonly customerService = inject(CustomerService);
  private readonly exportService = inject(ExportService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly reload$ = new Subject<void>();

  readonly customers = signal<Customer[]>([]);
  readonly selectedCustomer = signal<Customer | null>(null);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly isViewing = signal(false);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly notice = signal('');
  readonly pageNumber = signal(1);
  readonly pageSize = 20;
  readonly hasNextPage = computed(
    () => this.customers().length === this.pageSize
  );
  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly form = new FormGroup({
    userId: new FormControl<number | null>(null, Validators.min(1)),
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(100)]
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(100)]
    }),
    email: new FormControl('', { nonNullable: true, validators: Validators.email }),
    mobile: new FormControl('', { nonNullable: true }),
    dateOfBirth: new FormControl('', { nonNullable: true }),
    membershipNumber: new FormControl('', {
      nonNullable: true,
      validators: requiredText
    }),
    membershipTierId: new FormControl<number | null>(null, Validators.min(1)),
    status: new FormControl<CustomerStatus>('Active', { nonNullable: true })
  });

  constructor() {
    merge(
      this.searchControl.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => this.pageNumber.set(1))
      ),
      this.reload$
    ).pipe(
      switchMap(() => {
        this.isLoading.set(true);
        return this.customerService.searchCustomers(
          this.searchControl.value,
          this.pageNumber(),
          this.pageSize
        ).pipe(finalize(() => this.isLoading.set(false)));
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(customers => this.customers.set(customers));

    this.reload$.next();
  }

  startAdd(): void {
    this.editingId.set(null);
    this.selectedCustomer.set(null);
    this.notice.set('');
    this.form.reset(this.emptyForm());
    this.showForm.set(true);
  }

  editCustomer(customer: Customer): void {
    this.editingId.set(customer.id);
    this.selectedCustomer.set(null);
    this.notice.set('');
    this.form.reset({
      userId: customer.userId,
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email ?? '',
      mobile: customer.mobile ?? '',
      dateOfBirth: customer.dateOfBirth?.slice(0, 10) ?? '',
      membershipNumber: customer.membershipNumber,
      membershipTierId: customer.membershipTierId,
      status: customer.status
    });
    this.showForm.set(true);
  }

  viewCustomer(id: number): void {
    this.isViewing.set(true);
    this.selectedCustomer.set(null);
    this.customerService.getCustomer(id)
      .pipe(
        finalize(() => this.isViewing.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(customer => this.selectedCustomer.set(customer));
  }

  closeForm(): void {
    this.showForm.set(false);
    this.form.reset(this.emptyForm());
  }

  saveCustomer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const fields = {
      userId: value.userId,
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      email: value.email.trim() || null,
      mobile: value.mobile.trim() || null,
      dateOfBirth: value.dateOfBirth || null,
      membershipNumber: value.membershipNumber.trim(),
      membershipTierId: value.membershipTierId,
      status: value.status
    };
    const id = this.editingId();
    const request: Observable<unknown> = id === null
      ? this.customerService.createCustomer(fields)
      : this.customerService.updateCustomer({ id, ...fields });

    this.isSaving.set(true);
    request.pipe(
      finalize(() => this.isSaving.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      this.notice.set(id === null ? 'Customer created.' : 'Customer updated.');
      this.closeForm();
      this.reload$.next();
    });
  }

  previousPage(): void {
    if (this.pageNumber() > 1) {
      this.pageNumber.update(page => page - 1);
      this.reload$.next();
    }
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.pageNumber.update(page => page + 1);
      this.reload$.next();
    }
  }

  exportCustomers(): void {
    const columns: ExportColumn<Customer>[] = [
      { key: 'id', header: 'ID' },
      { key: 'membershipNumber', header: 'Membership number' },
      { key: 'firstName', header: 'First name' },
      { key: 'lastName', header: 'Last name' },
      { key: 'email', header: 'Email' },
      { key: 'mobile', header: 'Mobile' },
      { key: 'status', header: 'Status' },
      { key: 'registrationDate', header: 'Registration date' }
    ];
    this.exportService.exportToCsv(this.customers(), columns, 'Customers');
  }

  private emptyForm() {
    return {
      userId: null,
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      dateOfBirth: '',
      membershipNumber: '',
      membershipTierId: null,
      status: 'Active' as CustomerStatus
    };
  }
}
