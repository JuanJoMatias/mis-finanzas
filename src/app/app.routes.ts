import { Routes } from '@angular/router';
import { EnConstruccionPage } from './pages/en-construccion/en-construccion.page';
import { TabsPage } from './tabs/tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'inicio', component: EnConstruccionPage, data: { titulo: 'Inicio' } },
      {
        path: 'movimientos',
        loadComponent: () =>
          import('./pages/movimientos/movimientos.page').then((m) => m.MovimientosPage),
      },
      { path: 'resumen', component: EnConstruccionPage, data: { titulo: 'Resumen' } },
      {
        path: 'cuentas',
        loadComponent: () => import('./pages/cuentas/cuentas.page').then((m) => m.CuentasPage),
      },
      {
        path: 'cuentas/reparto',
        loadComponent: () => import('./pages/reparto/reparto.page').then((m) => m.RepartoPage),
      },
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
