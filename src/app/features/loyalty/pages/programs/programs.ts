import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Observable } from 'rxjs';
import {
  CreateLoyaltyProgramRequest,
  LoyaltyProgram,
  LoyaltyProgramStatus
} from '../../../../core/models/loyalty.model';
import { ExportColumn, ExportService } from '../../../../core/services/export.service';
import { LoyaltyProgramService } from '../../../../core/services/loyalty-program.service';
import { LoadingOverlay } from '../../../../shared/components/loading-overlay/loading-overlay';

const programRules: ValidatorFn = (control): ValidationErrors | null => {
  const startDate = String(control.get('startDate')?.value || '');
  const endDate = String(control.get('endDate')?.value || '');
  const minimum = Number(control.get('minimumRedemptionPoints')?.value);
  const maximum = control.get('maximumRedemptionPoints')?.value;
  const errors: ValidationErrors = {};

  if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
    errors['endDateAfterStartDate'] = true;
  }
  if (maximum !== null && maximum !== '' && Number(maximum) < minimum) {
    errors['maximumBelowMinimum'] = true;
  }

  return Object.keys(errors).length ? errors : null;
};

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

const requiredText: ValidatorFn = control =>
  typeof control.value === 'string' && !control.value.trim()
    ? { required: true }
    : null;

@Component({
  selector: 'app-loyalty-programs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingOverlay],
  templateUrl: './programs.html',
  styleUrl: './programs.scss'
})
export class Programs {
  private readonly programService = inject(LoyaltyProgramService);
  private readonly exportService = inject(ExportService);
  private readonly destroyRef = inject(DestroyRef);

  readonly programs = signal<LoyaltyProgram[]>([]);
  readonly selectedProgram = signal<LoyaltyProgram | null>(null);
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly isViewing = signal(false);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly notice = signal('');

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [requiredText]
    }),
    description: new FormControl('', { nonNullable: true }),
    startDate: new FormControl(toLocalDateTime(new Date().toISOString()), {
      nonNullable: true,
      validators: [Validators.required]
    }),
    endDate: new FormControl('', { nonNullable: true }),
    earningPointsPerCurrencyUnit: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(Number.MIN_VALUE)
    ]),
    minimumTransactionAmount: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0)
    ]),
    minimumRedemptionPoints: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0)
    ]),
    maximumRedemptionPoints: new FormControl<number | null>(null, [
      Validators.min(0)
    ]),
    pointsExpiryDays: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0)
    ]),
    status: new FormControl<LoyaltyProgramStatus>('Active', { nonNullable: true })
  }, { validators: programRules });

  constructor() {
    this.loadPrograms();
  }

  loadPrograms(): void {
    this.isLoading.set(true);
    this.programService.getPrograms().pipe(
      finalize(() => this.isLoading.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(programs => this.programs.set(programs));
  }

  startAdd(): void {
    this.editingId.set(null);
    this.selectedProgram.set(null);
    this.notice.set('');
    this.form.reset(this.emptyForm());
    this.showForm.set(true);
  }

  editProgram(program: LoyaltyProgram): void {
    this.editingId.set(program.id);
    this.selectedProgram.set(null);
    this.notice.set('');
    this.form.reset({
      name: program.name,
      description: program.description ?? '',
      startDate: toLocalDateTime(program.startDate),
      endDate: program.endDate ? toLocalDateTime(program.endDate) : '',
      earningPointsPerCurrencyUnit: program.earningPointsPerCurrencyUnit,
      minimumTransactionAmount: program.minimumTransactionAmount,
      minimumRedemptionPoints: program.minimumRedemptionPoints,
      maximumRedemptionPoints: program.maximumRedemptionPoints,
      pointsExpiryDays: program.pointsExpiryDays,
      status: program.status
    });
    this.showForm.set(true);
  }

  viewProgram(id: number): void {
    this.isViewing.set(true);
    this.selectedProgram.set(null);
    this.programService.getProgram(id).pipe(
      finalize(() => this.isViewing.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(program => this.selectedProgram.set(program));
  }

  closeForm(): void {
    this.showForm.set(false);
    this.form.reset(this.emptyForm());
  }

  saveProgram(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const fields: CreateLoyaltyProgramRequest = {
      name: value.name.trim(),
      description: value.description.trim() || null,
      startDate: new Date(value.startDate).toISOString(),
      endDate: value.endDate ? new Date(value.endDate).toISOString() : null,
      earningPointsPerCurrencyUnit: Number(value.earningPointsPerCurrencyUnit),
      minimumTransactionAmount: Number(value.minimumTransactionAmount),
      minimumRedemptionPoints: Number(value.minimumRedemptionPoints),
      maximumRedemptionPoints: value.maximumRedemptionPoints,
      pointsExpiryDays: Number(value.pointsExpiryDays),
      status: value.status
    };
    const id = this.editingId();
    const request: Observable<unknown> = id === null
      ? this.programService.createProgram(fields)
      : this.programService.updateProgram({ id, ...fields });

    this.isSaving.set(true);
    request.pipe(
      finalize(() => this.isSaving.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      this.notice.set(id === null ? 'Loyalty program created.' : 'Loyalty program updated.');
      this.closeForm();
      this.loadPrograms();
    });
  }

  exportPrograms(): void {
    const columns: ExportColumn<LoyaltyProgram>[] = [
      { key: 'id', header: 'ID' },
      { key: 'name', header: 'Name' },
      { key: 'status', header: 'Status' },
      { key: 'earningPointsPerCurrencyUnit', header: 'Points per currency unit' },
      { key: 'minimumTransactionAmount', header: 'Minimum transaction amount' },
      { key: 'minimumRedemptionPoints', header: 'Minimum redemption points' },
      { key: 'maximumRedemptionPoints', header: 'Maximum redemption points' },
      { key: 'pointsExpiryDays', header: 'Points expiry days' }
    ];
    this.exportService.exportToCsv(this.programs(), columns, 'Loyalty_Programs');
  }

  private emptyForm() {
    return {
      name: '',
      description: '',
      startDate: toLocalDateTime(new Date().toISOString()),
      endDate: '',
      earningPointsPerCurrencyUnit: null,
      minimumTransactionAmount: null,
      minimumRedemptionPoints: null,
      maximumRedemptionPoints: null,
      pointsExpiryDays: null,
      status: 'Active' as LoyaltyProgramStatus
    };
  }
}
