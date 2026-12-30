import { crearDatosIniciales } from '../models/datos-iniciales';
import { DatosApp, Gasto } from '../models/finanzas.model';
import { calcularCambios } from './cambios';

const gasto = (id: string, cambios: Partial<Gasto> = {}): Gasto => ({
  id,
  tipo: 'gasto',
  monto: 100,
  fecha: '2026-12-30',
  nota: '',
  cuentaId: 'a',
  categoriaId: 'comida',
  ...cambios,
});
const base = crearDatosIniciales();
const con = (...movimientos: Gasto[]): DatosApp => ({ ...base, movimientos });

describe('calcularCambios', () => {
  it('no escribe nada si nada cambió, aunque sean copias', () => {
    expect(calcularCambios(con(gasto('1')), structuredClone(con(gasto('1'))))).toEqual([]);
  });

  it('escribe solo lo agregado, editado o eliminado', () => {
    const editado = gasto('2', { monto: 500 });
    const cambios = calcularCambios(
      con(gasto('1'), gasto('2'), gasto('3')),
      con(gasto('1'), editado, gasto('4')),
    );
    const comun = { documento: '2026-12', lista: 'movimientos' };
    expect(cambios).toEqual([
      { ...comun, id: '2', valor: editado },
      { ...comun, id: '4', valor: gasto('4') },
      { ...comun, id: '3', valor: null },
    ]);
  });

  it('mueve el movimiento de documento cuando cambia de mes', () => {
    const movido = gasto('1', { fecha: '2026-11-02' });
    expect(calcularCambios(con(gasto('1')), con(movido))).toEqual([
      { documento: '2026-12', lista: 'movimientos', id: '1', valor: null },
      { documento: '2026-11', lista: 'movimientos', id: '1', valor: movido },
    ]);
  });

  it('guarda lo demás en el documento general', () => {
    const vacio = { ...base, categorias: [] };
    const cambios = calcularCambios(vacio, base);
    expect(cambios).toHaveLength(base.categorias.length);
    expect(new Set(cambios.map((c) => c.documento))).toEqual(new Set(['general']));
  });
});
