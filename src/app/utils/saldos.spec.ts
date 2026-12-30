import { Cuenta, Movimiento } from '../models/finanzas.model';
import { calcularSaldos } from './saldos';

const cuenta = (id: string, saldoInicial: number) => ({ id, saldoInicial }) as Cuenta;
const base = { fecha: '2026-01-15', nota: '' };

describe('calcularSaldos', () => {
  it('suma ingresos, resta gastos y mueve transferencias', () => {
    const movimientos: Movimiento[] = [
      { ...base, id: '1', tipo: 'ingreso', cuentaId: 'a', monto: 5000, fuente: 'otro' },
      { ...base, id: '2', tipo: 'gasto', cuentaId: 'a', monto: 1250, categoriaId: 'comida' },
      {
        ...base,
        id: '3',
        tipo: 'transferencia',
        cuentaOrigenId: 'a',
        cuentaDestinoId: 'b',
        monto: 2000,
      },
    ];
    const saldos = calcularSaldos([cuenta('a', 1000), cuenta('b', 0)], movimientos);
    expect(saldos.get('a')).toBe(2750);
    expect(saldos.get('b')).toBe(2000);
  });
});
