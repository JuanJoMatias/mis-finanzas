import { Centimos, Cuenta, Movimiento } from '../models/finanzas.model';

export interface Parte {
  id: string;
  monto: Centimos;
}

export interface ResumenMes {
  ingresos: Centimos;
  gastos: Centimos;
  /** De mayor a menor gasto. */
  porCategoria: Parte[];
  porCuenta: Parte[];
}

/**
 * Totales de un mes para el dinero propio o el de terceros, sin mezclarlos. Las transferencias
 * no cuentan: solo mueven dinero de una cuenta a otra.
 */
export function resumirMes(
  movimientos: Movimiento[],
  cuentas: Cuenta[],
  mes: string,
  dueno: 'propio' | 'terceros',
): ResumenMes {
  const deTerceros = new Set(cuentas.filter((c) => c.tipo === 'terceros').map((c) => c.id));
  const porCategoria = new Map<string, Centimos>();
  const porCuenta = new Map<string, Centimos>();
  let ingresos = 0;
  let gastos = 0;

  for (const m of movimientos) {
    if (m.tipo === 'transferencia' || !m.fecha.startsWith(mes)) continue;
    if (deTerceros.has(m.cuentaId) !== (dueno === 'terceros')) continue;
    if (m.tipo === 'ingreso') {
      ingresos += m.monto;
    } else {
      gastos += m.monto;
      porCategoria.set(m.categoriaId, (porCategoria.get(m.categoriaId) ?? 0) + m.monto);
      porCuenta.set(m.cuentaId, (porCuenta.get(m.cuentaId) ?? 0) + m.monto);
    }
  }
  return { ingresos, gastos, porCategoria: ordenar(porCategoria), porCuenta: ordenar(porCuenta) };
}

function ordenar(montos: Map<string, Centimos>): Parte[] {
  return [...montos].map(([id, monto]) => ({ id, monto })).sort((a, b) => b.monto - a.monto);
}
