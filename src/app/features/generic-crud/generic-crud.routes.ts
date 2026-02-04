import { Routes } from '@angular/router';

export const GENERIC_CRUD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./crud-generator/crud-generator.component').then(
        (m) => m.CrudGeneratorComponent
      ),
  },
];

export default GENERIC_CRUD_ROUTES;
