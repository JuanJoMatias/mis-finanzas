import { Cuenta, Fecha, Movimiento } from '../models/finanzas.model';

export interface FiltroMovimientos {
  /** 'YYYY-MM' */
  mes: string;
  cuentaId: string | null;
  categoriaId: string | null;
}

export interface DiaMovimientos {
  fecha: Fecha;
  movimientos: Movimiento[];
}

export function usaCuenta(m: Movimiento, cuentaId: string): boolean {
  return m.tipo === 'transferencia'
    ? m.cuentaOrigenId === cuentaId || m.cuentaDestinoId === cuentaId
    : m.cuentaId === cuentaId;
}

export function filtrarMovimientos(
  movimientos: Movimiento[],
  { mes, cuentaId, categoriaId }: FiltroMovimientos,
): Movimiento[] {
  return movimientos.filter(
    (m) =>
      m.fecha.startsWith(mes) &&
      (!cuentaId || usaCuenta(m, cuentaId)) &&
      (!categoriaId || (m.tipo === 'gasto' && m.categoriaId === categoriaId)),
  );
}

/** Días del más nuevo al más antiguo; dentro de cada día, primero lo último que se registró. */
export function agruparPorDia(movimientos: Movimiento[]): DiaMovimientos[] {
  const dias = new Map<Fecha, Movimiento[]>();
  for (const m of [...movimientos].reverse()) {
    dias.set(m.fecha, [...(dias.get(m.fecha) ?? []), m]);
  }
  return [...dias]
    .map(([fecha, lista]) => ({ fecha, movimientos: lista }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/**
 * Cuenta que se propone al registrar: la última usada con esa misma categoría o fuente;
 * si no hay, la última usada en ese tipo de movimiento; si no, la primera.
 */
export function sugerirCuenta(
  tipo: 'gasto' | 'ingreso',
  detalle: string | null,
  movimientos: Movimiento[],
  cuentasActivas: Cuenta[],
): string | null {
  const activas = new Set(cuentasActivas.map((c) => c.id));
  let ultima: string | null = null;
  for (const m of [...movimientos].reverse()) {
    if (m.tipo === 'transferencia' || m.tipo !== tipo || !activas.has(m.cuentaId)) continue;
    if ((m.tipo === 'gasto' ? m.categoriaId : m.fuente) === detalle) return m.cuentaId;
    ultima ??= m.cuentaId;
  }
  return ultima ?? cuentasActivas[0]?.id ?? null;
}
