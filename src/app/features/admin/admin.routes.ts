import { Routes } from '@angular/router';
import { adminGuard } from '../../core/auth/auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        redirectTo: 'screens',
        pathMatch: 'full',
      },
      {
        path: 'screens',
        loadComponent: () =>
          import('../screen-builder/screen-list/screen-list.component').then(
            (m) => m.ScreenListComponent
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./users/users.component').then((m) => m.UsersComponent),
      },
      {
        path: 'roles',
        loadComponent: () =>
          import('./roles/roles.component').then((m) => m.RolesComponent),
      },
      {
        path: 'permissions',
        loadComponent: () =>
          import('./permissions/permissions.component').then(
            (m) => m.PermissionsComponent
          ),
      },
    ],
  },
];

export default ADMIN_ROUTES;
