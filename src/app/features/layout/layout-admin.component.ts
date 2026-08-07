// layout-admin.component.ts
import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from'../../core/auth/auth.service';

@Component({
  selector: 'app-layout-admin',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout-admin.component.html',
})
export class LayoutAdminComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  currentUser = this.authService.getCurrentUserValue();
  get userInitial(): string {
    return this.currentUser?.email?.charAt(0).toUpperCase() || 'U';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
