import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, HttpClientModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {
  loginForm!: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {

        this.authService.getUserRole()?.subscribe(role => {
      switch(role) {
        case 'admin':
          this.router.navigate(['/admin']);
          break;
        case 'agent':
          this.router.navigate(['/agent']);
          break;
        case 'user':
          this.router.navigate(['/user']);
          break;
        default:
          this.router.navigate(['/']);
          break;
      }
    });
  }

  ngOnInit(): void {


    
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          
          // Store the token
          this.authService.setToken(response.access_token);
          
          // Navigate based on role
          switch(response.role) {
            case 'admin':
              this.router.navigate(['/admin']);
              break;
            case 'agent':
              this.router.navigate(['/agent']);
              break;
            default:
              this.router.navigate(['/user']);
              break;
          }
          
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error.message || 'An error occurred during login';
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }
}
