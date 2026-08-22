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
import { HangarsListComponent } from './features/hangar/hangar-list.component';
import { BaremesComponent } from './features/baremes/bareme.component';
import { UtilisateursComponent } from './features/utilisateur/utilisateurs.component';
import { RapportsComponent } from './features/rapports/rapports.component';
import { CampagnesComponent } from './features/campagnes/campagnes.component';
import { AddHangarComponent } from './features/hangar/add-hangar.component';
import { HangarDetailComponent } from './features/hangar/Hangar-details.component';
import { TypeIntrantsComponent } from './features/typeIntrant/type-intrants.component';
import { DashboardRouterComponent } from './features/dashboard/dashboard-router.component';
import { TransfertInitierComponent } from './features/transfert/transfert-initier.component';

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
        path: 'receptions',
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
      { path: 'dashboard', component: DashboardRouterComponent },

      { path: 'hangars', component: HangarsListComponent },
      { path: 'hangars/nouveau', component: AddHangarComponent },
      { path: 'hangars/:id', component: HangarDetailComponent },
      {
        path: 'transferts',
        component: TransfertsListComponent,
        canActivate: [roleGuard],
        data: { roles: ['DRDR'] },
      },
      { path: 'transferts/initier',
        component: TransfertInitierComponent,
        canActivate: [roleGuard],
        data: { roles: ['DRDR'] } },
      {
        path: 'campagnes',
        component: CampagnesComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },

      {
        path: 'baremes',
        component: BaremesComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },

      {
        path: 'utilisateurs',
        component: UtilisateursComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },
      { path: 'rapports', component: RapportsComponent },
      {
        path: 'types-intrants',
        component: TypeIntrantsComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'campagnes',
        component: CampagnesComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },
    ],
  },
];
