
import { Component } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './registration.html',
  styleUrl: './registration.scss'
})

export class Registration {

  userForm: FormGroup;

  showPassword = false;

  constructor(private fb: FormBuilder) {

    this.userForm = this.fb.group({

      id: [0],

      username: [
        '',
        [Validators.required, Validators.minLength(3)]
      ],

      password: [
        '',
        [Validators.required, Validators.minLength(6)]
      ],

      role: ['User', Validators.required],

      isActive: [true]

    });

  }

  // Submit Form
  onSubmit() {

    if (this.userForm.invalid) {

      this.userForm.markAllAsTouched();

      return;
    }

    const userData = this.userForm.value;

    console.log('Registration Data:', userData);

  }

  // Reset Form
  resetForm() {

    this.userForm.reset({

      id: 0,
      username: '',
      password: '',
      role: 'User',
      isActive: true

    });

    this.showPassword = false;

  }

}
