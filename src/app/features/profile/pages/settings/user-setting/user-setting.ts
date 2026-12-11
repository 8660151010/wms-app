
import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  signal
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  debounceTime,
  distinctUntilChanged,
  finalize,
  map,
  merge,
  Observable,
  Subject,
  switchMap,
  takeUntil,
  tap
} from 'rxjs';

import { LoadingOverlay } from '../../../../../shared/components/loading-overlay/loading-overlay';
import {
  CreateUserRequest,
  PagedResponse,
  UpdateUserRequest,
  User
} from '../../../../../core/models/profile.model';
import {
  ExportColumn,
  ExportService
} from '../../../../../core/services/export.service';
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

  @ViewChild('profileImageInput')
  profileImageInput!: ElementRef<HTMLInputElement>;

  filteredUsers: User[] = [];
  userForm!: FormGroup;

  showUserForm = false;
  isEditMode = false;
  selectedUserId: number | null = null;

  // Profile Image
  selectedProfileImage: File | null = null;
  profileImagePreview: string | null = null;
  removeExistingProfileImage = false;

  readonly isLoading = signal(false);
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

  // Search and Pagination Requests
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

        return this.userService
          .getSearchUsers(
            request.term,
            request.pageNumber,
            request.pageSize
          )
          .pipe(
            tap((response: PagedResponse<User>) => {
              this.filteredUsers = response.items;
              this.currentPage = response.pageNumber;
              this.pageSize = response.pageSize;
              this.totalRecords = response.totalRecords;
              this.totalPages = response.totalPages;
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

  // Select and Validate Profile Image
  onProfileImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.sendMessage.emit(
        'Please select a JPG, PNG or WEBP image.'
      );

      input.value = '';
      return;
    }

    // Maximum file size: 2 MB
    if (file.size > 2 * 1024 * 1024) {
      this.sendMessage.emit(
        'Image size should not exceed 2 MB.'
      );

      input.value = '';
      return;
    }

    this.selectedProfileImage = file;
    this.removeExistingProfileImage = false;

    const reader = new FileReader();

    reader.onload = () => {
      this.profileImagePreview = reader.result as string;
    };

    reader.onerror = () => {
      this.sendMessage.emit('Unable to preview selected image.');
      this.selectedProfileImage = null;
      this.profileImagePreview = null;
      input.value = '';
    };

    reader.readAsDataURL(file);
  }

  // Remove Selected or Existing Profile Image
  removeProfileImage(): void {

    this.selectedProfileImage = null;
    this.profileImagePreview = null;

    // Inform backend to remove the existing image during update.
    this.removeExistingProfileImage = this.isEditMode;

    if (this.profileImageInput) {
      this.profileImageInput.nativeElement.value = '';
    }
  }

  private buildUserFormData(
    formValue: Record<string, unknown>,
    isEditMode: boolean
  ): FormData {
    const formData = new FormData();

    formData.append('username', String(formValue['username']));
    formData.append('email', String(formValue['email']));
    formData.append('mobile', String(formValue['mobile']));
    formData.append('role', String(formValue['role']));
    formData.append('isActive', String(formValue['isActive']));
    formData.append(
      'organizationId',
      String(Number(formValue['organizationId']))
    );

    const password = String(formValue['password'] || '');
    if (password) {
      formData.append('password', password);
    }

    if (this.selectedProfileImage) {
      formData.append(
        'profileImage',
        this.selectedProfileImage,
        this.selectedProfileImage.name
      );
    }

    if (isEditMode && this.removeExistingProfileImage) {
      formData.append('removeProfileImage', 'true');
    }

    return formData;
  }

  // Save or Update User
  onSubmit(): void {

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formValue = this.userForm.getRawValue();
    const wasEditMode = this.isEditMode;

    const requiresMultipart =
      this.selectedProfileImage !== null ||
      (wasEditMode && this.removeExistingProfileImage);

    this.isLoading.set(true);

    this.loadingLabel = wasEditMode
      ? 'Updating user...'
      : 'Creating user...';

    let saveRequest$: Observable<User>;

    if (wasEditMode && this.selectedUserId !== null) {
      const updatePayload: UpdateUserRequest | FormData =
        requiresMultipart
          ? this.buildUserFormData(formValue, true)
          : {
              username: formValue.username,
              ...(formValue.password ? { password: formValue.password } : {}),
              role: formValue.role,
              isActive: formValue.isActive,
              email: formValue.email,
              mobile: formValue.mobile,
              organizationId: Number(formValue.organizationId)
            };

      saveRequest$ = this.userService.updateUser(
        this.selectedUserId,
        updatePayload
      );
    } else {
      const createPayload: CreateUserRequest | FormData =
        requiresMultipart
          ? this.buildUserFormData(formValue, false)
          : {
              username: formValue.username,
              password: String(formValue.password),
              role: formValue.role,
              isActive: formValue.isActive,
              email: formValue.email,
              mobile: formValue.mobile,
              organizationId: Number(formValue.organizationId)
            };

      saveRequest$ = this.userService.createUser(createPayload);
    }

    saveRequest$.pipe(

      switchMap(() => {

        this.cancelForm();

        this.searchTerm = '';
        this.currentPage = 1;

        return this.userService.getSearchUsers(
          '',
          this.currentPage,
          this.pageSize
        );
      }),

      finalize(() => {
        this.isLoading.set(false);
        this.loadingLabel = 'Loading users...';
      })

    ).subscribe(response => {

      this.sendMessage.emit(
        wasEditMode
          ? 'User updated successfully.'
          : 'User saved successfully.'
      );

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

    this.selectedProfileImage = null;
    this.profileImagePreview = user.profileImage || null;
    this.removeExistingProfileImage = false;

    this.userForm.patchValue({
      username: user.username,
      password: '',
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      isActive: user.isActive,
      organizationId: user.organizationId
    });

    // Password is optional while editing.
    const passwordControl = this.userForm.get('password');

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

    this.selectedProfileImage = null;
    this.profileImagePreview = null;
    this.removeExistingProfileImage = false;

    if (this.profileImageInput) {
      this.profileImageInput.nativeElement.value = '';
    }
  }

  // Delete User
  deleteUser(id: number): void {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.isLoading.set(true);
    this.loadingLabel = 'Deleting user...';

    this.userService.deleteUser(id).pipe(
      finalize(() => {
        this.isLoading.set(false);
        this.loadingLabel = 'Loading users...';
      }),
      takeUntil(this.destroy$)
    ).subscribe({

      next: () => {
        this.sendMessage.emit('User deleted successfully.');
        this.loadUsers();
      }

    });
  }

  // Search Users
  onSearch(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.searchTerm = input.value;
    this.currentPage = 1;

    this.searchSubject.next(this.searchTerm);
  }

    // Generate Page Numbers
  get pageNumbers(): number[] {

    const total = this.totalPages;

    if (total === 0) {
      return [];
    }

    return Array.from(
      { length: total },
      (_, index) => index + 1
    );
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
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadUsers();
  }

  // Previous Page
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadUsers();
    }
  }

  // Next Page
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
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
        formatter: (value: string | number | boolean | null | undefined) =>
          value === true ? 'Active' : 'Inactive'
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
