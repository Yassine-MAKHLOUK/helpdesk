import { Component, Inject, OnInit } from '@angular/core';
import { User } from '../../../shared/models/user.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-user-form-dialog-component',
  imports: [ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule],
  templateUrl: './user-form-dialog-component.html',
  styleUrl: './user-form-dialog-component.css'
})
export class UserFormDialogComponent  implements OnInit {
  edit = false;
  form : any;

  constructor(
    private fb: FormBuilder,
    public ref: MatDialogRef<UserFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data?: User
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: <'user' | 'admin'>'user',
      password: ['']
    });
    if (this.data) {
      this.edit = true;
      this.form.patchValue({
        name: this.data.name,
        email: this.data.email,
        role: this.data.role
      });
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  save(): void {
    const payload = this.form.value;
    if (this.edit) delete payload.password; // don't send empty password on edit
    this.ref.close(payload);
  }
}