// core/auth/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const rolesAutorises = route.data['roles'] as string[];
  const user = authService.getCurrentUserValue(); // à ajouter dans AuthService

  if (!authService.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  if (rolesAutorises && !rolesAutorises.includes(user?.role ?? '')) {
    router.navigate(['/acces-refuse']);
    return false;
  }

  return true;
};
