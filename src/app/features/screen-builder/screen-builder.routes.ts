import { Routes } from '@angular/router';

export const SCREEN_BUILDER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./screen-list/screen-list.component').then(
        (m) => m.ScreenListComponent
      ),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./designer/designer.component').then((m) => m.DesignerComponent),
  },
  {
    path: ':screenId',
    loadComponent: () =>
      import('./designer/designer.component').then((m) => m.DesignerComponent),
  },
];

export default SCREEN_BUILDER_ROUTES;
