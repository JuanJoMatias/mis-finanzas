import { Cuenta, Movimiento } from '../models/finanzas.model';
import { resumirMes } from './resumen';
import { agruparCuentas } from './saldos';

const cuentas = [
  { id: 'a', tipo: 'debito', archivada: false },
  { id: 'b', tipo: 'efectivo', archivada: true },
  { id: 't', tipo: 'terceros', archivada: false },
] as Cuenta[];

const gasto = (cuentaId: string, categoriaId: string, monto: number, fecha = '2026-12-10') =>
  ({ tipo: 'gasto', cuentaId, categoriaId, monto, fecha }) as Movimiento;
const ingreso = (cuentaId: string, monto: number) =>
  ({ tipo: 'ingreso', cuentaId, monto, fuente: 'otro', fecha: '2026-12-05' }) as Movimiento;

const movimientos = [
  ingreso('a', 10000),
  ingreso('t', 5000),
  gasto('a', 'comida', 1000),
  gasto('b', 'salidas', 3000),
  gasto('a', 'comida', 500),
  gasto('t', 'gasolina', 2000),
  gasto('a', 'comida', 9999, '2026-11-30'),
  {
    tipo: 'transferencia',
    cuentaOrigenId: 'a',
    cuentaDestinoId: 't',
    monto: 700,
    fecha: '2026-12-11',
  } as Movimiento,
];

describe('resumirMes', () => {
  it('suma solo el dinero propio del mes, sin transferencias', () => {
    expect(resumirMes(movimientos, cuentas, '2026-12', 'propio')).toEqual({
      ingresos: 10000,
      gastos: 4500,
      porCategoria: [
        { id: 'salidas', monto: 3000 },
        { id: 'comida', monto: 1500 },
      ],
      porCuenta: [
        { id: 'b', monto: 3000 },
        { id: 'a', monto: 1500 },
      ],
    });
  });

  it('separa el dinero de terceros', () => {
    const resumen = resumirMes(movimientos, cuentas, '2026-12', 'terceros');
    expect([resumen.ingresos, resumen.gastos]).toEqual([5000, 2000]);
  });
});

describe('agruparCuentas', () => {
  it('separa los totales y omite las archivadas', () => {
    const saldos = new Map([
      ['a', 100],
      ['b', 50],
      ['t', 30],
    ]);
    const { propio, terceros } = agruparCuentas(cuentas, saldos);
    expect([propio.total, terceros.total]).toEqual([100, 30]);
  });
});
