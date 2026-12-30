import { colorSobre, hexAHsv, hsvAHex, leerHex } from './color';

describe('color', () => {
  it('lee códigos con o sin # y rechaza lo demás', () => {
    expect(leerHex(' FF8800 ')).toBe('#ff8800');
    expect(leerHex('#4a7dff')).toBe('#4a7dff');
    expect(leerHex('#fff')).toBeNull();
    expect(leerHex('verde')).toBeNull();
  });

  it('convierte de ida y vuelta sin cambiar el color', () => {
    const colores = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#4a7dff', '#d95c6a'];
    for (const color of colores) expect(hsvAHex(hexAHsv(color))).toBe(color);
  });

  it('ubica el tono en el círculo', () => {
    expect(hsvAHex({ h: 60, s: 1, v: 1 })).toBe('#ffff00');
    expect(hsvAHex({ h: 360, s: 1, v: 1 })).toBe('#ff0000');
    expect(hexAHsv('#00ffff').h).toBe(180);
  });

  it('usa ícono oscuro solo sobre fondos claros', () => {
    expect(colorSobre('#ffff00')).toBe('#1c1c1e');
    expect(colorSobre('#4a7dff')).toBe('#ffffff');
  });
});
