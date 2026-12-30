import { formatearSoles } from './dinero';
import { hoy } from './fechas';
import { Reporte } from './reporte';

// Las librerías se cargan solo al exportar, para que la app siga abriendo rápido.

export async function crearExcel(reporte: Reporte): Promise<Blob> {
  const { default: escribir } = await import('write-excel-file/universal-single-thread');
  const titulos = (...textos: string[]) =>
    textos.map((value) => ({ value, fontWeight: 'bold' as const, backgroundColor: '#dbe6ff' }));
  const soles = (centimos: number) => ({ value: centimos / 100, format: '"S/" #,##0.00' });
  const negrita = (value: string) => ({ value, fontWeight: 'bold' as const });

  return escribir([
    {
      sheet: 'Resumen',
      columns: [{ width: 28 }, { width: 20 }, { width: 20 }, { width: 16 }],
      data: [
        [negrita('Cuádrate'), { value: reporte.periodo }],
        [],
        [{ value: 'Ingresos' }, soles(reporte.ingresos)],
        [{ value: 'Gastos' }, soles(reporte.gastos)],
        [negrita('Balance'), soles(reporte.ingresos - reporte.gastos)],
        [],
        titulos('Gastos por categoría', 'Monto'),
        ...reporte.categorias.map((c) => [{ value: c.nombre }, soles(c.monto)]),
        [],
        titulos('Cuenta', 'Entidad', 'Tipo', 'Saldo actual'),
        ...reporte.cuentas.map((c) => [
          { value: c.nombre },
          { value: c.entidad },
          { value: NOMBRES_TIPO[c.tipo] },
          soles(c.saldo),
        ]),
      ],
    },
    {
      sheet: 'Movimientos',
      stickyRowsCount: 1,
      columns: [12, 20, 28, 28, 14, 14, 14].map((width) => ({ width })),
      data: [
        titulos('Fecha', 'Detalle', 'Cuenta', 'Nota', 'Ingreso', 'Gasto', 'Transferencia'),
        ...reporte.filas.map((f) => [
          // A medianoche UTC, para que Excel muestre el mismo día en cualquier país.
          { value: new Date(f.fecha), format: 'dd/mm/yyyy' },
          { value: f.detalle },
          { value: f.cuenta },
          { value: f.nota },
          f.tipo === 'ingreso' ? soles(f.monto) : null,
          f.tipo === 'gasto' ? soles(f.monto) : null,
          f.tipo === 'transferencia' ? soles(f.monto) : null,
        ]),
      ],
    },
  ]).toBlob();
}

export async function crearPdf(reporte: Reporte): Promise<Blob> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const pdf = new jsPDF();
  const estilo = {
    margin: { left: 14, right: 14, bottom: 18 },
    styles: { fontSize: 9, textColor: 40 },
    headStyles: { fillColor: '#2f62d9', textColor: 255 },
  };
  let y = 20;
  const tabla = (titulo: string, head: string[], body: string[][], derecha: number[]) => {
    if (y > 250) {
      pdf.addPage();
      y = 20;
    }
    pdf.setFontSize(12).setTextColor(40).text(titulo, 14, y);
    autoTable(pdf, {
      ...estilo,
      startY: y + 3,
      head: [head],
      body: body.map((fila) => fila.map(paraPdf)),
      columnStyles: Object.fromEntries(derecha.map((i) => [i, { halign: 'right' as const }])),
      didParseCell: ({ section, column, cell }) => {
        if (section === 'head' && derecha.includes(column.index)) cell.styles.halign = 'right';
      },
      didDrawPage: ({ cursor }) => {
        y = (cursor?.y ?? y) + 12;
      },
    });
  };

  pdf.setFontSize(20).setTextColor(20).text('Cuádrate', 14, y);
  pdf.setFontSize(11).setTextColor(110);
  pdf.text(`${reporte.periodo} · Generado el ${dia(hoy())}`, 14, (y += 7));
  y += 12;

  tabla(
    'Resumen de mi dinero',
    ['Ingresos', 'Gastos', 'Balance'],
    [[reporte.ingresos, reporte.gastos, reporte.ingresos - reporte.gastos].map(formatearSoles)],
    [],
  );
  if (reporte.categorias.length) {
    tabla(
      'Gastos por categoría',
      ['Categoría', 'Monto'],
      reporte.categorias.map((c) => [c.nombre, formatearSoles(c.monto)]),
      [1],
    );
  }
  tabla(
    'Saldos actuales',
    ['Cuenta', 'Entidad', 'Tipo', 'Saldo'],
    [
      ...reporte.cuentas.map((c) => [
        c.nombre,
        c.entidad,
        NOMBRES_TIPO[c.tipo],
        formatearSoles(c.saldo),
      ]),
      ['Mi dinero', '', '', formatearSoles(reporte.miDinero)],
      ...(reporte.terceros
        ? [['Dinero de terceros', '', '', formatearSoles(reporte.terceros)]]
        : []),
    ],
    [3],
  );
  tabla(
    'Movimientos',
    ['Fecha', 'Detalle', 'Cuenta', 'Nota', 'Monto'],
    reporte.filas.map((f) => [
      dia(f.fecha),
      f.detalle,
      f.cuenta,
      f.nota,
      (f.tipo === 'gasto' ? '-' : f.tipo === 'ingreso' ? '+' : '') + formatearSoles(f.monto),
    ]),
    [4],
  );

  const paginas = pdf.getNumberOfPages();
  for (let i = 1; i <= paginas; i++) {
    pdf.setPage(i).setFontSize(9).setTextColor(130);
    pdf.text(`Página ${i} de ${paginas}`, 196, 288, { align: 'right' });
  }
  return pdf.output('blob');
}

export function descargar(contenido: Blob, nombre: string): void {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(contenido);
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000);
}

const NOMBRES_TIPO = {
  debito: 'Débito',
  efectivo: 'Efectivo',
  ahorro: 'Ahorro',
  terceros: 'Terceros',
};

/** '2026-12-30' -> '30/12/2026' */
function dia(fecha: string): string {
  return fecha.split('-').reverse().join('/');
}

/** Las fuentes básicas del PDF no tienen emojis: se quitan para que no salgan símbolos raros. */
function paraPdf(texto: string): string {
  return texto
    .normalize('NFC')
    .replace(/[^\x20-\x7e\xa0-\xff]/g, '')
    .replace(/ {2,}/g, ' ')
    .trim();
}
