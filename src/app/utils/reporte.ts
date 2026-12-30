import { Centimos, DatosApp, Movimiento, TipoCuenta } from '../models/finanzas.model';
import { FUENTES } from '../pages/movimientos/opciones-movimiento';
import { nombreMes } from './fechas';
import { resumirMes } from './resumen';
import { agruparCuentas, calcularSaldos } from './saldos';

export interface FilaReporte {
  fecha: string;
  detalle: string;
  cuenta: string;
  nota: string;
  /** Cada tipo va en su columna para que las sumas salgan bien. */
  tipo: Movimiento['tipo'];
  monto: Centimos;
}

export interface Reporte {
  periodo: string;
  ingresos: Centimos;
  gastos: Centimos;
  categorias: { nombre: string; monto: Centimos }[];
  /** Saldos de hoy, no del periodo. */
  cuentas: { nombre: string; entidad: string; tipo: TipoCuenta; saldo: Centimos }[];
  miDinero: Centimos;
  terceros: Centimos;
  /** Del más antiguo al más nuevo. */
  filas: FilaReporte[];
}

/** Datos listos para mostrar en Excel o PDF. Con mes vacío incluye todo el historial. */
export function crearReporte(datos: DatosApp, mes: string): Reporte {
  const { cuentas, categorias, movimientos } = datos;
  const cuenta = new Map(cuentas.map((c) => [c.id, c.nombre]));
  const categoria = new Map(categorias.map((c) => [c.id, c.nombre]));
  const saldos = calcularSaldos(cuentas, movimientos);
  const grupos = agruparCuentas(cuentas, saldos);
  const resumen = resumirMes(movimientos, cuentas, mes, 'propio');

  const describir = (m: Movimiento): Pick<FilaReporte, 'detalle' | 'cuenta'> => {
    switch (m.tipo) {
      case 'gasto':
        return {
          detalle: categoria.get(m.categoriaId) ?? '',
          cuenta: cuenta.get(m.cuentaId) ?? '',
        };
      case 'ingreso':
        return {
          detalle: FUENTES.find((f) => f.id === m.fuente)?.nombre ?? '',
          cuenta: cuenta.get(m.cuentaId) ?? '',
        };
      case 'transferencia':
        return {
          detalle: 'Transferencia',
          cuenta: `${cuenta.get(m.cuentaOrigenId) ?? ''} a ${cuenta.get(m.cuentaDestinoId) ?? ''}`,
        };
    }
  };

  return {
    periodo: mes ? nombreMes(mes) : 'Todo el historial',
    ingresos: resumen.ingresos,
    gastos: resumen.gastos,
    categorias: resumen.porCategoria.map(({ id, monto }) => ({
      nombre: categoria.get(id) ?? '',
      monto,
    })),
    cuentas: cuentas.map((c) => ({
      nombre: c.archivada ? `${c.nombre} (archivada)` : c.nombre,
      entidad: c.entidad,
      tipo: c.tipo,
      saldo: saldos.get(c.id) ?? 0,
    })),
    miDinero: grupos.propio.total,
    terceros: grupos.terceros.total,
    filas: movimientos
      .filter((m) => m.fecha.startsWith(mes))
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((m) => ({
        ...describir(m),
        fecha: m.fecha,
        nota: m.nota,
        tipo: m.tipo,
        monto: m.monto,
      })),
  };
}

/** Meses con movimientos, del más nuevo al más antiguo. */
export function mesesConMovimientos(movimientos: Movimiento[]): string[] {
  return [...new Set(movimientos.map((m) => m.fecha.slice(0, 7)))].sort().reverse();
}
