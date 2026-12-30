import { Centimos, ParteReparto } from '../models/finanzas.model';

export interface MontoRepartido {
  cuentaId: string;
  monto: Centimos;
}

/** Devuelve qué falta corregir en una regla, o null si está completa. */
export function validarPartes(partes: ParteReparto[]): string | null {
  if (partes.length === 0) return 'Agrega al menos una cuenta';
  if (partes.some((p) => !p.cuentaId)) return 'Elige la cuenta de cada parte';
  if (new Set(partes.map((p) => p.cuentaId)).size < partes.length) {
    return 'Cada cuenta puede aparecer una sola vez';
  }
  if (partes.some((p) => p.tipo === 'fijo' && !(p.monto > 0))) {
    return 'Escribe un monto fijo mayor que cero';
  }
  const porcentajes = partes.filter((p) => p.tipo === 'porcentaje');
  if (porcentajes.some((p) => !Number.isInteger(p.porcentaje) || p.porcentaje < 1)) {
    return 'Escribe porcentajes enteros, desde 1';
  }
  const suma = porcentajes.reduce((total, p) => total + p.porcentaje, 0);
  const restos = partes.filter((p) => p.tipo === 'resto').length;
  if (restos > 1) return 'Solo una cuenta puede recibir el resto';
  if (restos === 1) {
    return suma >= 100 ? 'Los porcentajes ya suman 100%: no queda resto' : null;
  }
  if (porcentajes.length === 0) return 'Falta una cuenta que reciba el resto';
  return suma === 100 ? null : `Los porcentajes suman ${suma}% y deben sumar 100%`;
}

/**
 * Divide un ingreso: primero los montos fijos (por cada vez, p. ej. por cada corte), luego los
 * porcentajes sobre lo que queda y al final el resto. Las partes siempre suman el total exacto.
 * Devuelve null si el ingreso no alcanza para los montos fijos.
 */
export function calcularReparto(
  total: Centimos,
  partes: ParteReparto[],
  veces = 1,
): MontoRepartido[] | null {
  const fijos = partes.reduce((suma, p) => suma + (p.tipo === 'fijo' ? p.monto * veces : 0), 0);
  if (fijos > total) return null;

  const base = total - fijos;
  const montos = partes.map((p) => {
    if (p.tipo === 'fijo') return p.monto * veces;
    return p.tipo === 'porcentaje' ? Math.floor((base * p.porcentaje) / 100) : 0;
  });

  let sobrante = total - montos.reduce((suma, monto) => suma + monto, 0);
  const resto = partes.findIndex((p) => p.tipo === 'resto');
  if (resto >= 0) {
    montos[resto] = sobrante;
  } else {
    // Los céntimos perdidos al redondear van a las partes que más perdieron.
    const perdida = (p: ParteReparto) =>
      p.tipo === 'porcentaje' ? (base * p.porcentaje) % 100 : -1;
    const orden = partes.map((_, i) => i).sort((a, b) => perdida(partes[b]) - perdida(partes[a]));
    for (const i of orden) {
      if (sobrante === 0) break;
      montos[i]++;
      sobrante--;
    }
  }

  return partes
    .map((p, i) => ({ cuentaId: p.cuentaId, monto: montos[i] }))
    .filter((parte) => parte.monto > 0);
}
