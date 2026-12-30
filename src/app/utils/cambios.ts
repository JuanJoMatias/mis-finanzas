import { DatosApp } from '../models/finanzas.model';

export const LISTAS = ['cuentas', 'categorias', 'movimientos', 'reglas', 'metas'] as const;
export type Lista = (typeof LISTAS)[number];

export interface Cambio {
  /** Documento de la nube: 'general' o el mes del movimiento, 'YYYY-MM'. */
  documento: string;
  lista: Lista;
  id: string;
  /** null: se eliminó. */
  valor: object | null;
}

/**
 * Lo que hay que escribir en la nube para pasar de unos datos a otros. Solo incluye lo que cambió,
 * para que dos dispositivos que editan cosas distintas no se pisen.
 */
export function calcularCambios(antes: DatosApp, despues: DatosApp): Cambio[] {
  const cambios: Cambio[] = [];
  for (const lista of LISTAS) {
    if (antes[lista] === despues[lista]) continue;
    const previos = new Map(antes[lista].map((x) => [x.id, x]));
    for (const valor of despues[lista]) {
      const previo = previos.get(valor.id);
      previos.delete(valor.id);
      if (previo === valor || JSON.stringify(previo) === JSON.stringify(valor)) continue;
      const documento = documentoDe(lista, valor);
      // Si cambió de mes, también se quita del mes anterior.
      if (previo && documentoDe(lista, previo) !== documento) {
        cambios.push({ documento: documentoDe(lista, previo), lista, id: valor.id, valor: null });
      }
      cambios.push({ documento, lista, id: valor.id, valor });
    }
    for (const [id, previo] of previos) {
      cambios.push({ documento: documentoDe(lista, previo), lista, id, valor: null });
    }
  }
  return cambios;
}

function documentoDe(lista: Lista, valor: object): string {
  return lista === 'movimientos' ? (valor as { fecha: string }).fecha.slice(0, 7) : 'general';
}
