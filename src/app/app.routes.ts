import { Routes } from '@angular/router';
import { EnConstruccionPage } from './pages/en-construccion/en-construccion.page';
import { PruebaDatosPage } from './pages/prueba-datos/prueba-datos.page';
import { TabsPage } from './tabs/tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'inicio', component: EnConstruccionPage, data: { titulo: 'Inicio' } },
      { path: 'movimientos', component: EnConstruccionPage, data: { titulo: 'Movimientos' } },
      { path: 'nuevo', component: EnConstruccionPage, data: { titulo: 'Nuevo movimiento' } },
      { path: 'resumen', component: EnConstruccionPage, data: { titulo: 'Resumen' } },
      { path: 'cuentas', component: PruebaDatosPage },
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
