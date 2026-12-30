import { Centimos, Meta } from '../models/finanzas.model';

export interface AvanceMeta {
  meta: Meta;
  ahorrado: Centimos;
  /** De 0 a 100. Solo llega a 100 cuando la meta está completa. */
  porcentaje: number;
}

/**
 * El avance es el saldo de la cuenta de la meta. Si varias metas comparten cuenta, el dinero
 * llena primero la más antigua, para no contarlo dos veces.
 */
export function calcularAvances(metas: Meta[], saldos: Map<string, Centimos>): AvanceMeta[] {
  const disponible = new Map(saldos);
  return metas.map((meta) => {
    const saldo = Math.max(disponible.get(meta.cuentaId) ?? 0, 0);
    const ahorrado = Math.min(saldo, meta.objetivo);
    disponible.set(meta.cuentaId, saldo - ahorrado);
    return { meta, ahorrado, porcentaje: Math.floor((ahorrado / meta.objetivo) * 100) };
  });
}
