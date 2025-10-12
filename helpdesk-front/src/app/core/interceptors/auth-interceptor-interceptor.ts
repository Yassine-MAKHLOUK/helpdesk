import { HttpInterceptorFn } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const authInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
  debugger;
  const auth = inject(AuthService);
  const token = auth.getToken();
  console.log(token);
  

  // Clone and add Authorization header if token exists, AND always send cookies
  const authReq = req.clone({
    withCredentials: true,   // ← send Sanctum session cookie
    headers: token
      ? req.headers.set('Authorization', `Bearer ${token}`)
      : req.headers
  });

  return next(authReq);
};
