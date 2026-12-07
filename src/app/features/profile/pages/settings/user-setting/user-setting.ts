
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnDestroy, OnInit, Output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  finalize,
  map,
  merge,
  Subject,
  switchMap,
  takeUntil,
  tap
} from 'rxjs';
import { LoadingOverlay } from '../../../../../shared/components/loading-overlay/loading-overlay';
import { CreateUserRequest, PagedResponse, User } from '../../../../../core/models/profile.model';
import { ExportColumn, ExportService } from '../../../../../core/services/export.service';
import { UserService } from '../../../../../core/services/user.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, LoadingOverlay],
  selector: 'app-user-setting',
  styleUrl: './user-setting.scss',
  templateUrl: './user-setting.html',
})
export class UserSetting implements OnDestroy, OnInit {

  @Output() sendMessage = new EventEmitter<string | null>();

  filteredUsers: User[] = [];
  userForm!: FormGroup;

  showUserForm = false;
  isEditMode = false;
  selectedUserId: number | null = null;

  readonly isLoading = signal(false);
  loadError = '';
  loadingLabel = 'Loading users...';

  // Search and Pagination
  searchTerm = '';
  currentPage = 1;
  pageSize = 5;
  totalRecords = 0;
  totalPages = 0;

  private readonly searchSubject = new Subject<string>();
  private readonly pageRequestSubject = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private exportService: ExportService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.connectSearchRequests();
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Initialize User Form
  initializeForm(): void {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [
        Validators.required,
        Validators.minLength(8)
      ]],
      role: ['', Validators.required],
      isActive: [true],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      mobile: ['', Validators.required],
      organizationId: [1, [
        Validators.required,
        Validators.min(1)
      ]]
    });
  }

  // Load Users
  loadUsers(): void {
    this.pageRequestSubject.next();
  }

  private connectSearchRequests(): void {
    const searchRequests$ = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      map(term => ({
        term,
        pageNumber: 1,
        pageSize: this.pageSize
      }))
    );
    const pageRequests$ = this.pageRequestSubject.pipe(
      map(() => ({
        term: this.searchTerm,
        pageNumber: this.currentPage,
        pageSize: this.pageSize
      }))
    );

    merge(searchRequests$, pageRequests$).pipe(
      switchMap(request => {
        this.isLoading.set(true);
        this.loadError = '';

        return this.userService
          .getSearchUsers(request.term, request.pageNumber, request.pageSize)
          .pipe(
            tap((response: PagedResponse<User>) => {
              this.filteredUsers = response.items;
              this.currentPage = response.pageNumber;
              this.pageSize = response.pageSize;
              this.totalRecords = response.totalRecords;
              this.totalPages = response.totalPages;
            }),
            catchError(error => {
              console.error('Unable to search users:', error);
              this.loadError = 'Unable to search users. Please try again.';
              this.filteredUsers = [];
              this.totalRecords = 0;
              this.totalPages = 0;
              return EMPTY;
            }),
            finalize(() => this.isLoading.set(false))
          );
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  // Open Add User Form
  addUser(): void {
    this.isEditMode = false;
    this.selectedUserId = null;

    this.resetForm();

    const passwordControl = this.userForm.get('password');

    passwordControl?.setValidators([
      Validators.required,
    Validators.minLength(8)
    ]);

    passwordControl?.updateValueAndValidity();

    this.showUserForm = true;
  }

  // Save or Update User
onSubmit(): void {
  if (this.userForm.invalid) {
    this.userForm.markAllAsTouched();
    return;
  }

  const formData = this.userForm.getRawValue();

  // Update User
  if (this.isEditMode && this.selectedUserId !== null) {
    this.filteredUsers = this.filteredUsers.map(user => user.id === this.selectedUserId ? { ...user, ...formData } : user  );
    this.cancelForm();
    return;
  }

  // Create User
  const request: CreateUserRequest = {...formData, organizationId: Number(formData.organizationId) };

  this.isLoading.set(true);
  this.loadError = '';
  this.loadingLabel = 'Creating user...';

  this.userService.createUser(request).pipe(
    switchMap(() => {
      this.cancelForm();
      this.searchTerm = '';
      this.currentPage = 1;

      return this.userService.getSearchUsers('', this.currentPage, this.pageSize);
    }),
    catchError(error => {
      console.error('Unable to save user:', error);
      this.loadError = 'Unable to save user. Please try again.';
      return EMPTY;
    }),
    finalize(() => {
      this.isLoading.set(false);
      this.loadingLabel = 'Loading users...';
    })
  ).subscribe(response => {
    this.sendMessage.emit('User saved successfully.');
    this.filteredUsers = response.items;
    this.currentPage = response.pageNumber;
    this.pageSize = response.pageSize;
    this.totalRecords = response.totalRecords;
    this.totalPages = response.totalPages;
  });
}

// Open Edit User Form
editUser(user: User): void {
  this.isEditMode = true;
  this.selectedUserId = user.id;

  this.userForm.patchValue({
    username: user.username,
    password: '',
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    isActive: user.isActive,
    organizationId: user.organizationId
  });

  // Password is optional while editing
  const passwordControl = this.userForm.get('password');

  passwordControl?.clearValidators();
    passwordControl?.setValidators([
    Validators.minLength(8)
    ]);

  passwordControl?.updateValueAndValidity();

    this.showUserForm = true;
}

// Cancel Form
cancelForm(): void {
  this.showUserForm = false;
  this.isEditMode = false;
  this.selectedUserId = null;

  this.resetForm();
}

// Reset Form
resetForm(): void {
  this.userForm.reset({
    username: '',
    password: '',
    role: '',
    isActive: true,
    email: '',
    mobile: '',
    organizationId: 1
  });
}

// Delete User
deleteUser(id: number): void {
  if(!confirm('Are you sure you want to delete this user?')) {
  return;
}

this.isLoading.set(true);
this.loadError = '';
this.loadingLabel = 'Deleting user...';

this.userService.deleteUser(id).subscribe({
  next: () => {
    this.loadingLabel = 'Loading users...';
    this.isLoading.set(false);
    this.loadUsers();
  },
  error: (error: any) => {
    this.isLoading.set(false);
    this.loadingLabel = 'Loading users...';
    console.error('Unable to delete user:', error);
    this.loadError = 'Unable to delete user. Please try again.';
  }
});
  }

  // Generate Page Numbers
  get pageNumbers(): number[] {
  const total = this.totalPages;

  if (total === 0) {
    return [];
  }

  return Array.from({ length: total }, (_, index) => index + 1);
}

// Search Users
onSearch(event: Event): void {
  const input = event.target as HTMLInputElement;

  this.searchTerm = input.value;
  this.currentPage = 1;
  this.searchSubject.next(this.searchTerm);
}

// Change Page Size
onPageSizeChange(event: Event): void {
  const select = event.target as HTMLSelectElement;
  this.pageSize = Number(select.value);
  this.currentPage = 1;
  this.loadUsers();
}

// Go to Selected Page
goToPage(page: number): void {
  if(page < 1 || page > this.totalPages) {
  return;
}
this.currentPage = page;
this.loadUsers();
  }

// Previous Page
previousPage(): void {
  if(this.currentPage > 1) {
  this.currentPage--;
  this.loadUsers();
}
  }

// Next Page
nextPage(): void {
  if(this.currentPage < this.totalPages) {
  this.currentPage++;
  this.loadUsers();
}
  }

// Export Users to CSV

exportUsers(): void {

  const columns: ExportColumn<User>[] = [
    { key: 'id', header: 'ID' },
    { key: 'username', header: 'Username' },
    { key: 'email', header: 'Email' },
    { key: 'mobile', header: 'Mobile' },
    { key: 'role', header: 'Role' },
    {
      key: 'isActive',
      header: 'Status',
      formatter: (value: string | number | boolean | null) => value === true ? 'Active' : 'Inactive'
    },
    {
      key: 'organizationName',
      header: 'Organization'
    },
    { key: 'organizationId', header: 'Organization ID' },
    { key: 'createdDate', header: 'Created Date' },
    { key: 'updatedDate', header: 'Updated Date' },
    { key: 'createdBy', header: 'Created By' }
  ];

  this.exportService.exportToCsv(
    this.filteredUsers,  
  columns,
    'User_Management'
  );
}

}
