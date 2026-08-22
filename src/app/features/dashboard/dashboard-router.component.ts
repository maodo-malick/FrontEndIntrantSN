import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardAdminComponent } from './dashboard-admin.component';
import { DashboardDrdrComponent } from './dashboard-drdr.component';

@Component({
  selector: 'app-dashboard-router',
  standalone: true,
  imports: [DashboardAdminComponent, DashboardDrdrComponent],
  template: `
    @if (role === 'ADMIN') {
      <app-dashboard-admin />
    } @else if (role === 'DRDR') {
      <app-dashboard-drdr />
    }
  `,
})
export class DashboardRouterComponent {
  private authService = inject(AuthService);
  role = this.authService.getCurrentUserValue()?.role;
}
