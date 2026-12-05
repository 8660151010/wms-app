
import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../core/models/profile.model';
import { LoadingOverlay } from '../../../../shared/components/loading-overlay/loading-overlay';
import { finalize } from 'rxjs';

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

  constructor(private fb: FormBuilder, private userService: UserService) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadUsers();    
  }

  initializeForm(): void {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      role: ['', Validators.required],
      isActive: [true],
      email: ['', [Validators.required, Validators.email]],
      organizationId: [1, [Validators.required, Validators.min(1)]]
    });
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.loadError = '';

    this.userService.getUsers()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: response => {
          this.users = response ?? [];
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

    this.userForm.get('password')?.setValidators([
      Validators.required,
      Validators.minLength(8)
    ]);

    this.userForm.get('password')?.updateValueAndValidity();

    this.showUserForm = true;

    this.loadUsers();
  }

  // Save or Update User
  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formData = this.userForm.getRawValue();

    if (this.isEditMode && this.selectedUserId !== null) {
      this.users = this.users.map(user =>
        user.id === this.selectedUserId
          ? {
              ...user,
              username: formData.username,
              email: formData.email,
              role: formData.role,
              isActive: formData.isActive,
              organizationId: formData.organizationId,
              passwordHash: formData.password ? 'UPDATED_BY_BACKEND' : user.passwordHash
            }
          : user
      );
      console.log('User updated:', formData);
    } else {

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

    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.setValidators([
      Validators.minLength(8)
    ]);
    this.userForm.get('password')?.updateValueAndValidity();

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
    if (confirm('Are you sure you want to delete this user?')) {
      this.isLoading.set(true);
      this.loadError = '';
      this.userService.deleteUser(id)
        .pipe(finalize(() => this.isLoading.set(false)))
        .subscribe({
          next: () => {
            this.users = this.users.filter(user => user.id !== id);
          },
          error: error => {
            console.error('Unable to delete user:', error);
            this.loadError = 'Unable to delete user. Please try again.';
          }
        });
    }
  }
}
