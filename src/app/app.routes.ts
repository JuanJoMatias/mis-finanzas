import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { SesionService } from './services/sesion.service';
import { TabsPage } from './tabs/tabs.page';

export const routes: Routes = [
  {
    path: 'bienvenida',
    loadComponent: () => import('./pages/bienvenida/bienvenida.page').then((m) => m.BienvenidaPage),
  },
  {
    path: '',
    component: TabsPage,
    canActivate: [
      () => (inject(SesionService).debeElegir() ? inject(Router).parseUrl('/bienvenida') : true),
    ],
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
      {
        path: 'cuentas/sesion',
        loadComponent: () => import('./pages/sesion/sesion.page').then((m) => m.SesionPage),
      },
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
