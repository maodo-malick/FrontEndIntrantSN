import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { LayoutComponent } from './features/layout/layout.component';
import { authGuard } from './core/auth/auth.gard';
import {DistributionComponent} from './features/distribution/distribution.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { EnrollmentComponent } from './features/enrollment/enrollment.component';
import { AgriculteurListComponent } from './features/agriculteurs/agriculteur-list.component';
import { AgriculteurDetailComponent } from './features/agriculteurs/agriculteur-detail.component';
import { StocksComponent } from './features/stocks/stocks.component';
import {TransfertsListComponent} from './features/transfert/transfert-list.component';
import { ReceptionComponent } from './features/reception/reception.component';
import { roleGuard } from './core/auth/role.guard';
import { AccesRefuseComponent } from './features/access-refuse/acces-refuse.component';
import { LayoutAdminComponent } from './features/layout/layout-admin.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'distributions', component: DistributionComponent },
      { path: 'enrollment', component: EnrollmentComponent },
      { path: 'agriculteurs', component: AgriculteurListComponent },
      { path: 'agriculteurs/:id', component: AgriculteurDetailComponent },
      {
        path: 'stocks',
        component: StocksComponent,
        canActivate: [roleGuard],
        data: { roles: ['GESTIONNAIRE'] },
      },
      {
        path: 'transferts',
        component: TransfertsListComponent,
        canActivate: [roleGuard],
        data: { roles: ['GESTIONNAIRE'] },
      },
      {
        path: 'reception',
        component: ReceptionComponent,
        canActivate: [roleGuard],
        data: { roles: ['GESTIONNAIRE'] },
      },
      { path: 'acces-refuse', component: AccesRefuseComponent },
      // les autres pages viendront au fur et à mesure
    ],
  },
  {
    path: 'admin',
    component: LayoutAdminComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['DRDR', 'ADMIN'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent }, // placeholder, à remplacer plus tard
    ],
  },
];
