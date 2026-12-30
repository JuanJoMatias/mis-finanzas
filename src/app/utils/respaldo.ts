import { VERSION_DATOS } from '../models/datos-iniciales';
import { DatosApp } from '../models/finanzas.model';
import { validarPartes } from './reparto';

/** Nombre interno anterior a "Cuádrate": no cambiarlo, o los respaldos ya exportados no servirían. */
const APP = 'mis-finanzas';

/** Error con un mensaje pensado para mostrarse a la persona. */
export class RespaldoInvalido extends Error {}

export function crearRespaldo(datos: DatosApp, fecha = new Date()): string {
  return JSON.stringify({ app: APP, exportado: fecha.toISOString(), datos }, null, 2);
}

/** Lee un respaldo y revisa todo su contenido: un archivo dañado no debe reemplazar datos buenos. */
export function leerRespaldo(texto: string): { exportado: Date; datos: DatosApp } {
  let archivo: { app?: unknown; exportado?: unknown; datos?: unknown } | null;
  try {
    archivo = JSON.parse(texto);
  } catch {
    throw new RespaldoInvalido('El archivo no es un JSON válido.');
  }
  if (archivo?.app !== APP || !esObjeto(archivo.datos)) {
    throw new RespaldoInvalido('El archivo no es un respaldo de Cuádrate.');
  }
  const datos = migrar(archivo.datos as unknown as DatosApp);
  validar(datos);
  const exportado = new Date(String(archivo.exportado));
  if (isNaN(exportado.getTime())) throw new RespaldoInvalido('El respaldo no tiene fecha.');
  return { exportado, datos };
}

/** Convierte datos de versiones anteriores a la actual. */
export function migrar(datos: DatosApp): DatosApp {
  switch (datos.version) {
    case VERSION_DATOS:
      return datos;
    case 1:
      return { ...datos, version: VERSION_DATOS, metas: [] };
    default:
      throw new RespaldoInvalido('Los datos son de una versión que esta app no reconoce.');
  }
}

type Fila = Record<string, unknown>;

function validar(datos: DatosApp): void {
  const { cuentas, categorias, movimientos, reglas, metas } = datos as unknown as Record<
    string,
    unknown
  >;

  const idsCuenta = revisar('cuentas', cuentas, (c) => {
    return (
      textos(c, 'nombre', 'entidad', 'destino', 'color', 'icono') &&
      ['debito', 'efectivo', 'ahorro', 'terceros'].includes(c['tipo'] as string) &&
      Number.isSafeInteger(c['saldoInicial']) &&
      typeof c['archivada'] === 'boolean'
    );
  });
  const esCuenta = (id: unknown) => idsCuenta.has(id as string);

  const idsCategoria = revisar('categorías', categorias, (c) => textos(c, 'nombre', 'icono'));

  revisar('movimientos', movimientos, (m) => {
    if (!esMonto(m['monto']) || !textos(m, 'nota') || !esFecha(m['fecha'])) return false;
    switch (m['tipo']) {
      case 'gasto':
        return esCuenta(m['cuentaId']) && idsCategoria.has(m['categoriaId'] as string);
      case 'ingreso':
        return (
          esCuenta(m['cuentaId']) &&
          esFuente(m['fuente']) &&
          (m['repartoId'] === undefined || textos(m, 'repartoId'))
        );
      case 'transferencia':
        return (
          esCuenta(m['cuentaOrigenId']) &&
          esCuenta(m['cuentaDestinoId']) &&
          m['cuentaOrigenId'] !== m['cuentaDestinoId']
        );
      default:
        return false;
    }
  });

  revisar('reglas', reglas, (r) => {
    const partes = r['partes'];
    return (
      esFuente(r['fuente']) &&
      Array.isArray(partes) &&
      partes.every(
        (p) =>
          esObjeto(p) &&
          esCuenta(p['cuentaId']) &&
          (p['tipo'] === 'resto' ||
            p['tipo'] === 'porcentaje' ||
            (p['tipo'] === 'fijo' && esMonto(p['monto']))),
      ) &&
      validarPartes(partes) === null
    );
  });

  revisar('metas', metas, (m) => {
    return textos(m, 'nombre') && esMonto(m['objetivo']) && esCuenta(m['cuentaId']);
  });
}

/** Revisa cada fila de una lista y devuelve sus ids. */
function revisar(nombre: string, lista: unknown, esValida: (fila: Fila) => boolean): Set<string> {
  if (!Array.isArray(lista)) throw new RespaldoInvalido(`Al respaldo le faltan ${nombre}.`);
  const ids = new Set<string>();
  lista.forEach((fila, i) => {
    if (
      !esObjeto(fila) ||
      !textos(fila, 'id') ||
      ids.has(fila['id'] as string) ||
      !esValida(fila)
    ) {
      throw new RespaldoInvalido(`El respaldo tiene un error en ${nombre}, elemento ${i + 1}.`);
    }
    ids.add(fila['id'] as string);
  });
  return ids;
}

function esObjeto(valor: unknown): valor is Fila {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function textos(fila: Fila, ...campos: string[]): boolean {
  return campos.every((campo) => typeof fila[campo] === 'string');
}

function esMonto(valor: unknown): boolean {
  return Number.isSafeInteger(valor) && (valor as number) > 0;
}

function esFecha(valor: unknown): boolean {
  return typeof valor === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(valor);
}

function esFuente(valor: unknown): boolean {
  return ['rappi', 'barberia', 'otro'].includes(valor as string);
}
