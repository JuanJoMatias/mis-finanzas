import { DatosApp } from './finanzas.model';

/** Se aumenta cuando cambia la forma de DatosApp, para poder convertir los datos antiguos. */
export const VERSION_DATOS = 2;

export function crearDatosIniciales(): DatosApp {
  return {
    version: VERSION_DATOS,
    cuentas: [],
    categorias: [
      { id: 'comida', nombre: 'Comida', icono: 'restaurant' },
      { id: 'gasolina', nombre: 'Gasolina', icono: 'speedometer' },
      { id: 'mantenimiento', nombre: 'Mantenimiento', icono: 'construct' },
      { id: 'accesorios', nombre: 'Accesorios', icono: 'headset' },
      { id: 'salidas', nombre: 'Salidas', icono: 'beer' },
      { id: 'suscripciones', nombre: 'Suscripciones', icono: 'repeat' },
      { id: 'linea', nombre: 'Línea móvil', icono: 'phone-portrait' },
      { id: 'barberia', nombre: 'Barbería', icono: 'cut' },
      { id: 'otros', nombre: 'Otros', icono: 'ellipsis-horizontal' },
    ],
    movimientos: [],
    reglas: [],
    metas: [],
  };
}
