import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';


export const adminAuthGuard: CanActivateFn = (route, state) => {
    // 1. Inject AuthService and Router
  const auth = inject(AuthService);
  const router = inject(Router);

  // 2. If authenticated, allow access
  if (auth.isAuthenticated()) {
    auth.getUserRole().subscribe(role => {
        if (role === 'admin') {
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
