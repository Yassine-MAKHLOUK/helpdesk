import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  // 1. Inject AuthService and Router
  const auth = inject(AuthService);
  const router = inject(Router);

  // 2. If authenticated, allow access
  if (auth.isAuthenticated()) {
    auth.getUserRole().subscribe(role => {
        if (role === 'user') {
          // allow user-only behavior
          return true;
        }else{
          router.navigate([`/${role}`]);
          return false;
        }
    });
    return true;
  }

  // 3. If not, return a UrlTree to redirect to home ('' path)
  router.navigate(['']);
  return false;
};
