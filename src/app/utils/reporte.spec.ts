import { crearDatosIniciales } from '../models/datos-iniciales';
import { Cuenta, DatosApp } from '../models/finanzas.model';
import { crearReporte, mesesConMovimientos } from './reporte';

const cuenta = (id: string, cambios: Partial<Cuenta> = {}): Cuenta => ({
  id,
  nombre: id.toUpperCase(),
  entidad: '',
  destino: '',
  tipo: 'debito',
  color: '#4a7dff',
  icono: 'card',
  saldoInicial: 1000,
  archivada: false,
  ...cambios,
});

const datos: DatosApp = {
  ...crearDatosIniciales(),
  cuentas: [cuenta('a'), cuenta('b', { archivada: true }), cuenta('t', { tipo: 'terceros' })],
  movimientos: [
    {
      id: '1',
      tipo: 'gasto',
      monto: 300,
      fecha: '2026-12-05',
      nota: 'x',
      cuentaId: 'a',
      categoriaId: 'comida',
    },
    {
      id: '2',
      tipo: 'ingreso',
      monto: 500,
      fecha: '2026-12-01',
      nota: '',
      cuentaId: 'a',
      fuente: 'barberia',
    },
    {
      id: '3',
      tipo: 'transferencia',
      monto: 200,
      fecha: '2026-12-06',
      nota: '',
      cuentaOrigenId: 'a',
      cuentaDestinoId: 'b',
    },
    {
      id: '4',
      tipo: 'gasto',
      monto: 900,
      fecha: '2026-12-07',
      nota: '',
      cuentaId: 't',
      categoriaId: 'otros',
    },
    {
      id: '5',
      tipo: 'gasto',
      monto: 100,
      fecha: '2026-11-30',
      nota: '',
      cuentaId: 'a',
      categoriaId: 'comida',
    },
  ],
};

describe('reporte', () => {
  it('filtra el mes y ordena por fecha', () => {
    const { periodo, filas } = crearReporte(datos, '2026-12');
    expect(periodo).toBe('Diciembre de 2026');
    expect(filas.map((f) => f.fecha.slice(8))).toEqual(['01', '05', '06', '07']);
    expect(filas[0]).toMatchObject({
      detalle: 'Barbería',
      cuenta: 'A',
      tipo: 'ingreso',
      monto: 500,
    });
    expect(filas[2]).toMatchObject({ detalle: 'Transferencia', cuenta: 'A a B' });
  });

  it('no mezcla dinero de terceros ni transferencias en los totales', () => {
    const r = crearReporte(datos, '2026-12');
    expect([r.ingresos, r.gastos]).toEqual([500, 300]);
    expect(r.categorias).toEqual([{ nombre: 'Comida', monto: 300 }]);
  });

  it('sin mes incluye todo, y los saldos siempre son los actuales', () => {
    const todo = crearReporte(datos, '');
    expect(todo.filas).toHaveLength(5);
    expect(todo.gastos).toBe(400);
    expect([todo.miDinero, todo.terceros]).toEqual([900, 100]);
    expect(crearReporte(datos, '2026-12').cuentas).toEqual(todo.cuentas);
    expect(todo.cuentas[1]).toMatchObject({ nombre: 'B (archivada)', saldo: 1200 });
  });

  it('lista los meses con movimientos', () => {
    expect(mesesConMovimientos(datos.movimientos)).toEqual(['2026-12', '2026-11']);
  });
});
