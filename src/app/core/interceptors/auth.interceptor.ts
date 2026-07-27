import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token;

  // Le login ne doit JAMAIS porter un ancien token
  const estLogin = req.url.endsWith('/login');

  if (token && !estLogin && req.url.includes('/api')) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
  } else {
    req = req.clone({ setHeaders: { Accept: 'application/json' } });
  }
  return next(req);
};
