import { Pipe, PipeTransform } from '@angular/core';
import { Centimos } from '../models/finanzas.model';

const formato = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

/** 123450 -> 'S/ 1,234.50' */
export function formatearSoles(monto: Centimos): string {
  return formato.format(monto / 100);
}

/**
 * '20', '20.5' o '20,50' -> céntimos. Devuelve null si no es un monto válido.
 * '1,500' es inválido a propósito: no se sabe si es mil quinientos o uno y medio.
 */
export function leerSoles(texto: string): Centimos | null {
  const partes = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(texto.trim());
  if (!partes) return null;
  return Number(partes[1]) * 100 + Number((partes[2] ?? '').padEnd(2, '0'));
}

@Pipe({ name: 'soles' })
export class SolesPipe implements PipeTransform {
  transform(monto: Centimos): string {
    return formatearSoles(monto);
  }
}
