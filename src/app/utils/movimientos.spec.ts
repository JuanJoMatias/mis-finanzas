import { Cuenta, Movimiento } from '../models/finanzas.model';
import { agruparPorDia, filtrarMovimientos, sugerirCuenta } from './movimientos';

const gasto = (id: string, fecha: string, cuentaId: string, categoriaId: string): Movimiento => ({
  id,
  tipo: 'gasto',
  monto: 100,
  nota: '',
  fecha,
  cuentaId,
  categoriaId,
});

const movimientos: Movimiento[] = [
  gasto('1', '2026-12-10', 'a', 'gasolina'),
  gasto('2', '2026-12-28', 'b', 'comida'),
  gasto('3', '2026-12-10', 'b', 'comida'),
  {
    id: '4',
    tipo: 'transferencia',
    monto: 100,
    nota: '',
    fecha: '2026-11-30',
    cuentaOrigenId: 'a',
    cuentaDestinoId: 'b',
  },
];
const cuentas = [{ id: 'c' }, { id: 'a' }, { id: 'b' }] as Cuenta[];
const ids = (lista: Movimiento[]) => lista.map((m) => m.id);

describe('movimientos', () => {
  it('filtra por mes, cuenta y categoría', () => {
    const todo = { mes: '2026-12', cuentaId: null, categoriaId: null };
    expect(ids(filtrarMovimientos(movimientos, todo))).toEqual(['1', '2', '3']);
    expect(ids(filtrarMovimientos(movimientos, { ...todo, cuentaId: 'a' }))).toEqual(['1']);
    expect(ids(filtrarMovimientos(movimientos, { ...todo, categoriaId: 'comida' }))).toEqual([
      '2',
      '3',
    ]);
  });

  it('una transferencia aparece en sus dos cuentas', () => {
    const noviembre = { mes: '2026-11', categoriaId: null };
    expect(ids(filtrarMovimientos(movimientos, { ...noviembre, cuentaId: 'a' }))).toEqual(['4']);
    expect(ids(filtrarMovimientos(movimientos, { ...noviembre, cuentaId: 'b' }))).toEqual(['4']);
  });

  it('agrupa por día, primero lo más reciente', () => {
    const dias = agruparPorDia(movimientos);
    expect(dias.map((d) => d.fecha)).toEqual(['2026-12-28', '2026-12-10', '2026-11-30']);
    expect(ids(dias[1].movimientos)).toEqual(['3', '1']);
  });

  it('propone la cuenta usada antes con esa categoría', () => {
    expect(sugerirCuenta('gasto', 'gasolina', movimientos, cuentas)).toBe('a');
    expect(sugerirCuenta('gasto', 'salidas', movimientos, cuentas)).toBe('b');
    expect(sugerirCuenta('ingreso', 'otro', movimientos, cuentas)).toBe('c');
    expect(sugerirCuenta('gasto', 'gasolina', movimientos, [])).toBeNull();
  });
});
