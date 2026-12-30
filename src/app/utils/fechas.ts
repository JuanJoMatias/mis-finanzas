import { Fecha } from '../models/finanzas.model';

/** Fecha local. No usar toISOString(): en Perú, desde las 7 p. m. ya devuelve el día siguiente. */
export function aFecha(dia: Date): Fecha {
  const mes = String(dia.getMonth() + 1).padStart(2, '0');
  return `${dia.getFullYear()}-${mes}-${String(dia.getDate()).padStart(2, '0')}`;
}

export function hoy(): Fecha {
  return aFecha(new Date());
}

/** 'YYYY-MM' más o menos la cantidad de meses indicada. */
export function moverMes(mes: string, cantidad: number): string {
  const [anio, numero] = mes.split('-').map(Number);
  return aFecha(new Date(anio, numero - 1 + cantidad, 1)).slice(0, 7);
}

/** '2026-12' -> 'Diciembre de 2026' */
export function nombreMes(mes: string): string {
  const [anio, numero] = mes.split('-').map(Number);
  const texto = new Date(anio, numero - 1, 1).toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** 'Hoy', 'Ayer' o 'Lunes, 28 de diciembre'. */
export function nombreDia(fecha: Fecha, referencia = new Date()): string {
  if (fecha === aFecha(referencia)) return 'Hoy';
  const ayer = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate() - 1);
  if (fecha === aFecha(ayer)) return 'Ayer';
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const texto = new Date(anio, mes - 1, dia).toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
