import { ParteReparto } from '../models/finanzas.model';
import { calcularReparto, validarPartes } from './reparto';

const porcentaje = (cuentaId: string, valor: number): ParteReparto => ({
  tipo: 'porcentaje',
  cuentaId,
  porcentaje: valor,
});
const fijo = (cuentaId: string, monto: number): ParteReparto => ({ tipo: 'fijo', cuentaId, monto });
const resto = (cuentaId: string): ParteReparto => ({ tipo: 'resto', cuentaId });

const porcentajes = [porcentaje('a', 40), porcentaje('b', 20), porcentaje('c', 40)];
const montos = (partes: ParteReparto[], total: number, veces?: number) =>
  calcularReparto(total, partes, veces)?.map((p) => p.monto);

describe('calcularReparto', () => {
  it('divide por porcentajes', () => {
    expect(montos(porcentajes, 12000)).toEqual([4800, 2400, 4800]);
  });

  it('da el monto fijo por cada vez y el resto a la otra cuenta', () => {
    const partes = [fijo('a', 500), resto('b')];
    expect(montos(partes, 1500)).toEqual([500, 1000]);
    expect(montos(partes, 4500, 3)).toEqual([1500, 3000]);
  });

  it('aplica los porcentajes a lo que queda después de los fijos', () => {
    expect(montos([fijo('a', 1000), porcentaje('b', 50), resto('c')], 11000)).toEqual([
      1000, 5000, 5000,
    ]);
  });

  it('siempre suma el total exacto', () => {
    const tercios = [porcentaje('a', 33), porcentaje('b', 33), porcentaje('c', 34)];
    for (const partes of [porcentajes, tercios, [porcentaje('a', 15), resto('b')]]) {
      for (let total = 1; total <= 1000; total++) {
        const suma = montos(partes, total)?.reduce((a, b) => a + b, 0);
        expect(suma).toBe(total);
      }
    }
  });

  it('avisa si no alcanza y omite las partes en cero', () => {
    expect(calcularReparto(400, [fijo('a', 500), resto('b')])).toBeNull();
    expect(calcularReparto(500, [fijo('a', 500), resto('b')])).toEqual([
      { cuentaId: 'a', monto: 500 },
    ]);
  });
});

describe('validarPartes', () => {
  it('acepta reglas completas', () => {
    expect(validarPartes(porcentajes)).toBeNull();
    expect(validarPartes([fijo('a', 500), resto('b')])).toBeNull();
    expect(validarPartes([porcentaje('a', 30), resto('b')])).toBeNull();
  });

  it.each([
    ['sin partes', []],
    ['sin cuenta', [porcentaje('', 100)]],
    ['cuenta repetida', [porcentaje('a', 50), porcentaje('a', 50)]],
    ['suma distinta de 100', [porcentaje('a', 50), porcentaje('b', 40)]],
    ['solo un monto fijo', [fijo('a', 500)]],
    ['monto fijo en cero', [fijo('a', 0), resto('b')]],
    ['dos restos', [resto('a'), resto('b')]],
    ['100% y además resto', [porcentaje('a', 100), resto('b')]],
    ['porcentaje inválido', [porcentaje('a', NaN), resto('b')]],
  ])('rechaza: %s', (_, partes) => {
    expect(validarPartes(partes as ParteReparto[])).not.toBeNull();
  });
});
