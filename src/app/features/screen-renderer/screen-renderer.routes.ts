import { Routes } from '@angular/router';

export const SCREEN_RENDERER_ROUTES: Routes = [
  {
    path: ':screenSlug',
    loadComponent: () =>
      import('./renderer.component').then((m) => m.RendererComponent),
  },
];

export default SCREEN_RENDERER_ROUTES;
