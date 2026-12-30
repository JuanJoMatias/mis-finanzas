import { Meta } from '../models/finanzas.model';
import { calcularAvances } from './metas';

const meta = (id: string, cuentaId: string, objetivo: number): Meta => ({
  id,
  nombre: id,
  cuentaId,
  objetivo,
});
const avances = (metas: Meta[], saldo: number) =>
  calcularAvances(metas, new Map([['a', saldo]])).map((a) => [a.ahorrado, a.porcentaje]);

describe('calcularAvances', () => {
  it('usa el saldo de la cuenta, entre 0 y el objetivo', () => {
    expect(avances([meta('m', 'a', 50000)], 20620)).toEqual([[20620, 41]]);
    expect(avances([meta('m', 'a', 50000)], 60000)).toEqual([[50000, 100]]);
    expect(avances([meta('m', 'a', 50000)], -100)).toEqual([[0, 0]]);
    expect(avances([meta('m', 'a', 50000)], 49999)).toEqual([[49999, 99]]);
  });

  it('no cuenta dos veces el dinero de una cuenta compartida', () => {
    expect(avances([meta('m', 'a', 50000), meta('n', 'a', 20000)], 60000)).toEqual([
      [50000, 100],
      [10000, 50],
    ]);
  });
});
