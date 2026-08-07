// core/layout/layout.component.ts
import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import {AuthService} from '../../core/auth/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
})
export class LayoutComponent {
  authService = inject(AuthService);
  router = inject(Router);
  currentUser = this.authService.getCurrentUserValue();
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
