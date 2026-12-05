
import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { finalize } from 'rxjs';

import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../core/models/profile.model';
import { LoadingOverlay } from '../../../../shared/components/loading-overlay/loading-overlay';
import { ExportService, ExportColumn } from '../../../../core/services/export.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, LoadingOverlay],
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class Settings implements OnInit {

  users: User[] = [];

  userForm!: FormGroup;

  showUserForm = false;
  isEditMode = false;
  selectedUserId: number | null = null;

  readonly isLoading = signal(false);
  loadError = '';

  readonly Math = Math;

  // Search and Pagination
  searchTerm = '';
  currentPage = 1;
  pageSize = 10;

  readonly pageSizeOptions = [5, 10, 25, 50];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private exportService: ExportService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadUsers();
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
      organizationId: [1, [
        Validators.required,
        Validators.min(1)
      ]]
    });
  }

  // Load Users
  loadUsers(): void {
    this.isLoading.set(true);
    this.loadError = '';

    this.userService.getUsers()
      .pipe(
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (response: User[]) => {
          this.users = response ?? [];
          this.currentPage = 1;
        },
        error: error => {
          console.error('Unable to load users:', error);
          this.loadError = 'Unable to load users. Please try again.';
        }
      });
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

    if (this.isEditMode && this.selectedUserId !== null) {

      // Update existing user locally
      this.users = this.users.map(user =>
        user.id === this.selectedUserId
          ? {
            ...user,
            username: formData.username,
            email: formData.email,
            role: formData.role,
            isActive: formData.isActive,
            organizationId: formData.organizationId
          }
          : user
      );

      console.log('User updated:', formData);

    } else {

      // Add new user locally
      const newUser: User = {
        id: Math.max(0, ...this.users.map(user => user.id)) + 1,
        username: formData.username,
        passwordHash: '',
        email: formData.email,
        role: formData.role,
        isActive: formData.isActive,
        organizationId: formData.organizationId
      };

      this.users = [...this.users, newUser];

      console.log('New user:', formData);
    }

    this.cancelForm();
    this.adjustCurrentPage();
  }

  // Open Edit User Form
  editUser(user: User): void {
    this.isEditMode = true;
    this.selectedUserId = user.id;

    this.userForm.patchValue({
      username: user.username,
      password: '',
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      organizationId: user.organizationId ?? 1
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
      organizationId: 1
    });
  }

  // Delete User
  deleteUser(id: number): void {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.isLoading.set(true);
    this.loadError = '';

    this.userService.deleteUser(id)
      .pipe(
        finalize(() => this.isLoading.set(false))
      ).subscribe({
        next: () => {
          this.users = this.users.filter(user => user.id !== id);
          this.adjustCurrentPage();
        },
        error: error => {
          console.error('Unable to delete user:', error);
          this.loadError = 'Unable to delete user. Please try again.';
        }
      });
  }

  // Filter Users Based on Search
  get filteredUsers(): User[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.users;
    }

    return this.users.filter(user => {

      const id = String(user.id ?? '').toLowerCase();
      const username = (user.username ?? '').toLowerCase();
      const email = (user.email ?? '').toLowerCase();
      const role = (user.role ?? '').toLowerCase();

      const status = user.isActive ? 'active' : 'inactive';

      return (
        id.includes(search) ||
        username.includes(search) ||
        email.includes(search) ||
        role.includes(search) ||
        status.includes(search)
      );
    });
  }

  // Calculate Total Pages
  get totalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.pageSize);
  }

  // Get Users for Current Page
  get paginatedUsers(): User[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredUsers.slice(
      startIndex,
      startIndex + this.pageSize
    );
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

  // Search Users
  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.searchTerm = input.value;
    this.currentPage = 1;
  }

  // Change Page Size
  onPageSizeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.pageSize = Number(select.value);
    this.currentPage = 1;
  }

  // Go to Selected Page
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }
    this.currentPage = page;
  }

  // Previous Page
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Next Page
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // Adjust Page After Delete or Data Changes
  private adjustCurrentPage(): void {
    if (this.totalPages === 0) {
      this.currentPage = 1;
      return;
    }

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
  }
  // Export Users to CSV

  exportUsers(): void {

    const columns: ExportColumn<User>[] = [
      { key: 'id', header: 'ID' },
      { key: 'username', header: 'Username' },
      { key: 'email', header: 'Email' },
      { key: 'role', header: 'Role' },
      {
        key: 'isActive',
        header: 'Status',
        formatter: (value) => value ? 'Active' : 'Inactive'
      },
      {
        key: 'organizationId',
        header: 'Organization ID'
      }
    ];

    this.exportService.exportToCsv(
      this.filteredUsers,
      columns,
      'User_Management'
    );
  }

}
