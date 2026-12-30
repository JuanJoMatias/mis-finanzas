/** Tono (0-360), saturación (0-1) y brillo (0-1): las tres medidas del círculo de colores. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** 'ff8800' o '#FF8800' -> '#ff8800'. Devuelve null si no es un color. */
export function leerHex(texto: string): string | null {
  const partes = /^#?([\da-f]{6})$/i.exec(texto.trim());
  return partes ? `#${partes[1].toLowerCase()}` : null;
}

export function hsvAHex({ h, s, v }: Hsv): string {
  const canal = (n: number) => {
    const k = (n + h / 60) % 6;
    const valor = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(valor * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${canal(5)}${canal(3)}${canal(1)}`;
}

export function hexAHsv(hex: string): Hsv {
  const [r, g, b] = canales(hex);
  const v = Math.max(r, g, b);
  const rango = v - Math.min(r, g, b);
  let h = 0;
  if (rango > 0) {
    if (v === r) h = ((g - b) / rango + 6) % 6;
    else if (v === g) h = (b - r) / rango + 2;
    else h = (r - g) / rango + 4;
  }
  return { h: h * 60, s: v === 0 ? 0 : rango / v, v };
}

/** Color del ícono que se lee sobre ese fondo: blanco, salvo en fondos claros. */
export function colorSobre(fondo: string): string {
  const [r, g, b] = canales(fondo);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.7 ? '#1c1c1e' : '#ffffff';
}

function canales(hex: string): number[] {
  const limpio = leerHex(hex) ?? '#000000';
  return [1, 3, 5].map((i) => parseInt(limpio.slice(i, i + 2), 16) / 255);
}
