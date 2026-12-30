import { crearDatosIniciales, VERSION_DATOS } from '../models/datos-iniciales';
import { DatosApp } from '../models/finanzas.model';
import { crearRespaldo, leerRespaldo, migrar, RespaldoInvalido } from './respaldo';

const cuenta = (id: string) => ({
  id,
  nombre: id,
  entidad: '',
  destino: '',
  tipo: 'debito' as const,
  color: '#4a7dff',
  icono: 'card',
  saldoInicial: 1000,
  archivada: false,
});
const base = { monto: 100, fecha: '2026-12-30', nota: '' };

const datos: DatosApp = {
  ...crearDatosIniciales(),
  cuentas: [cuenta('a'), cuenta('b')],
  movimientos: [
    { ...base, id: '1', tipo: 'gasto', cuentaId: 'a', categoriaId: 'comida' },
    { ...base, id: '2', tipo: 'ingreso', cuentaId: 'a', fuente: 'rappi', repartoId: 'r' },
    { ...base, id: '3', tipo: 'transferencia', cuentaOrigenId: 'a', cuentaDestinoId: 'b' },
  ],
  reglas: [
    {
      id: 'r1',
      fuente: 'barberia',
      partes: [
        { tipo: 'fijo', cuentaId: 'a', monto: 500 },
        { tipo: 'resto', cuentaId: 'b' },
      ],
    },
  ],
  metas: [{ id: 'm1', nombre: 'Meta', cuentaId: 'b', objetivo: 50000 }],
};

/** Respaldo con un cambio hecho a mano. */
const alterado = (cambio: (d: any) => void) => {
  const copia = structuredClone(datos);
  cambio(copia);
  return crearRespaldo(copia);
};

describe('respaldo', () => {
  it('recupera exactamente lo exportado', () => {
    const fecha = new Date(2026, 11, 30);
    expect(leerRespaldo(crearRespaldo(datos, fecha))).toEqual({ exportado: fecha, datos });
  });

  it('acepta respaldos de la versión 1, sin metas', () => {
    const { metas, ...anterior } = { ...datos, version: 1 };
    const { datos: leidos } = leerRespaldo(crearRespaldo(anterior as DatosApp));
    expect(leidos).toEqual({ ...datos, version: VERSION_DATOS, metas: [] });
  });

  it('no acepta datos de una versión futura', () => {
    expect(() => migrar({ ...datos, version: 99 })).toThrow(RespaldoInvalido);
  });

  it.each([
    ['texto que no es JSON', 'hola'],
    ['null', 'null'],
    ['otro JSON', '{"datos":{}}'],
    ['listas faltantes', alterado((d) => delete d.movimientos)],
    ['monto con decimales', alterado((d) => (d.movimientos[0].monto = 10.5))],
    ['monto negativo', alterado((d) => (d.movimientos[0].monto = -100))],
    ['cuenta que no existe', alterado((d) => (d.movimientos[0].cuentaId = 'z'))],
    ['categoría que no existe', alterado((d) => (d.movimientos[0].categoriaId = 'z'))],
    ['fecha inválida', alterado((d) => (d.movimientos[0].fecha = '30/12/2026'))],
    ['ids repetidos', alterado((d) => (d.cuentas[1].id = 'a'))],
    ['regla incompleta', alterado((d) => d.reglas[0].partes.pop())],
    ['meta sin objetivo', alterado((d) => (d.metas[0].objetivo = 0))],
  ])('rechaza: %s', (_, texto) => {
    expect(() => leerRespaldo(texto)).toThrow(RespaldoInvalido);
  });
});
