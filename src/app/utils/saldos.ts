import { Centimos, Cuenta, Movimiento } from '../models/finanzas.model';

/** Saldo actual de cada cuenta: saldo inicial más todos sus movimientos. */
export function calcularSaldos(
  cuentas: Cuenta[],
  movimientos: Movimiento[],
): Map<string, Centimos> {
  const saldos = new Map(cuentas.map((c) => [c.id, c.saldoInicial]));
  const sumar = (id: string, monto: Centimos) => saldos.set(id, (saldos.get(id) ?? 0) + monto);

  for (const m of movimientos) {
    switch (m.tipo) {
      case 'gasto':
        sumar(m.cuentaId, -m.monto);
        break;
      case 'ingreso':
        sumar(m.cuentaId, m.monto);
        break;
      case 'transferencia':
        sumar(m.cuentaOrigenId, -m.monto);
        sumar(m.cuentaDestinoId, m.monto);
        break;
    }
  }
  return saldos;
}

export interface GrupoCuentas {
  titulo: string;
  cuentas: Cuenta[];
  total: Centimos;
}

/** Cuentas activas separadas en dinero propio y de terceros. */
export function agruparCuentas(
  cuentas: Cuenta[],
  saldos: Map<string, Centimos>,
): { propio: GrupoCuentas; terceros: GrupoCuentas } {
  const crear = (titulo: string, lista: Cuenta[]): GrupoCuentas => ({
    titulo,
    cuentas: lista,
    total: lista.reduce((suma, c) => suma + (saldos.get(c.id) ?? 0), 0),
  });
  const activas = cuentas.filter((c) => !c.archivada);
  return {
    propio: crear(
      'Mi dinero',
      activas.filter((c) => c.tipo !== 'terceros'),
    ),
    terceros: crear(
      'Dinero de terceros',
      activas.filter((c) => c.tipo === 'terceros'),
    ),
  };
}
