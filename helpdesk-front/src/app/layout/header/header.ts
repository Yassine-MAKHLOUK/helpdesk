import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  standalone: true,
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  logout() {
    
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.logout().subscribe({
      next: () => {
        this.authService.removeToken();
        this.router.navigate(['']);
        this.isLoading = false;
        // After logoutAll, AuthService already cleared storage and navigated.
      },
      error: (err) => {
        this.isLoading = false;
        // Even on error, AuthService.logoutAll() cleared storage & navigated
        this.errorMessage = err?.error?.message || 'Error during logout';
      }
    });
  }

  isLoggedIn(): boolean {
    return this.authService.isAuthenticated();
  }

}
