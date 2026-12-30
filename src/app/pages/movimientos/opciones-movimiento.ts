import {
  beer,
  bicycle,
  cash,
  construct,
  cut,
  ellipsisHorizontal,
  headset,
  phonePortrait,
  repeat,
  restaurant,
  speedometer,
  swapHorizontal,
} from 'ionicons/icons';
import { FuenteIngreso, Movimiento } from '../../models/finanzas.model';

export const TIPOS_MOVIMIENTO: { valor: Movimiento['tipo']; nombre: string }[] = [
  { valor: 'gasto', nombre: 'Gasto' },
  { valor: 'ingreso', nombre: 'Ingreso' },
  { valor: 'transferencia', nombre: 'Transferencia' },
];

export const FUENTES: { id: FuenteIngreso; nombre: string; icono: string }[] = [
  { id: 'rappi', nombre: 'Rappi', icono: 'bicycle' },
  { id: 'barberia', nombre: 'Barbería', icono: 'cut' },
  { id: 'otro', nombre: 'Otro', icono: 'cash' },
];

/** Íconos de categorías, fuentes y transferencias. */
export const ICONOS_MOVIMIENTO: Record<string, string> = {
  beer,
  bicycle,
  cash,
  construct,
  cut,
  'ellipsis-horizontal': ellipsisHorizontal,
  headset,
  'phone-portrait': phonePortrait,
  repeat,
  restaurant,
  speedometer,
  'swap-horizontal': swapHorizontal,
};
