import { formatearSoles, leerSoles } from './dinero';

describe('dinero', () => {
  it.each([
    ['20', 2000],
    ['20.5', 2050],
    ['20,50', 2050],
    [' 0.05 ', 5],
    ['0', 0],
  ])('lee "%s" como %i céntimos', (texto, esperado) => {
    expect(leerSoles(texto)).toBe(esperado);
  });

  it.each(['', 'abc', '-5', '1,500', '1.234', '.', '5.'])('rechaza "%s"', (texto) => {
    expect(leerSoles(texto)).toBeNull();
  });

  it('muestra soles con dos decimales', () => {
    expect(formatearSoles(123450).replace(/\s/g, ' ')).toBe('S/ 1,234.50');
  });
});
