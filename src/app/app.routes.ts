import { Routes } from '@angular/router';
import { TabsPage } from './tabs/tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'inicio',
        loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
      },
      {
        path: 'movimientos',
        loadComponent: () =>
          import('./pages/movimientos/movimientos.page').then((m) => m.MovimientosPage),
      },
      {
        path: 'resumen',
        loadComponent: () => import('./pages/resumen/resumen.page').then((m) => m.ResumenPage),
      },
      {
        path: 'cuentas',
        loadComponent: () => import('./pages/cuentas/cuentas.page').then((m) => m.CuentasPage),
      },
      {
        path: 'cuentas/reparto',
        loadComponent: () => import('./pages/reparto/reparto.page').then((m) => m.RepartoPage),
      },
      {
        path: 'cuentas/metas',
        loadComponent: () => import('./pages/metas/metas.page').then((m) => m.MetasPage),
      },
      {
        path: 'cuentas/respaldo',
        loadComponent: () => import('./pages/respaldo/respaldo.page').then((m) => m.RespaldoPage),
      },
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
