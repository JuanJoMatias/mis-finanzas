import {
  bagHandle,
  bicycle,
  briefcase,
  card,
  cash,
  cut,
  home,
  people,
  phonePortrait,
  wallet,
} from 'ionicons/icons';
import { TipoCuenta } from '../../models/finanzas.model';

export const TIPOS_CUENTA: { valor: TipoCuenta; nombre: string }[] = [
  { valor: 'debito', nombre: 'Tarjeta de débito' },
  { valor: 'efectivo', nombre: 'Efectivo' },
  { valor: 'ahorro', nombre: 'Ahorro' },
  { valor: 'terceros', nombre: 'Fondo de terceros' },
];

export const COLORES_CUENTA = [
  { valor: '#4a7dff', nombre: 'Azul' },
  { valor: '#2fa36b', nombre: 'Verde' },
  { valor: '#e08a2e', nombre: 'Naranja' },
  { valor: '#d95c6a', nombre: 'Rojo' },
  { valor: '#8a63d2', nombre: 'Morado' },
  { valor: '#2a9db0', nombre: 'Turquesa' },
  { valor: '#6b7280', nombre: 'Gris' },
];

/** La clave es el nombre que se guarda en la cuenta. */
export const ICONOS_CUENTA: Record<string, string> = {
  card,
  wallet,
  cash,
  briefcase,
  people,
  bicycle,
  cut,
  'bag-handle': bagHandle,
  'phone-portrait': phonePortrait,
  home,
};
