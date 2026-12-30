import { aFecha, moverMes, nombreDia, nombreMes } from './fechas';

describe('fechas', () => {
  it('usa el día local, también de noche', () => {
    expect(aFecha(new Date(2026, 11, 30, 23, 30))).toBe('2026-12-30');
  });

  it('cambia de mes y de año', () => {
    expect(moverMes('2026-12', 1)).toBe('2027-01');
    expect(moverMes('2026-01', -1)).toBe('2025-12');
  });

  it('muestra nombres de mes y de día', () => {
    const referencia = new Date(2027, 0, 1);
    expect(nombreMes('2026-12')).toBe('Diciembre de 2026');
    expect(nombreDia('2027-01-01', referencia)).toBe('Hoy');
    expect(nombreDia('2026-12-31', referencia)).toBe('Ayer');
    expect(nombreDia('2026-12-28', referencia)).toBe('Lunes, 28 de diciembre');
  });
});
