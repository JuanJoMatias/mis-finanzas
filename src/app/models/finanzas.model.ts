/** Dinero en céntimos enteros (S/ 20.50 = 2050): así las sumas no acumulan errores de decimales. */
export type Centimos = number;

/** Fecha local en formato 'YYYY-MM-DD'. */
export type Fecha = string;

export type TipoCuenta = 'debito' | 'efectivo' | 'ahorro' | 'terceros';

export interface Cuenta {
  id: string;
  nombre: string;
  /** Banco o entidad. Nunca guardar aquí números de tarjeta. */
  entidad: string;
  tipo: TipoCuenta;
  /** Para qué se usa la cuenta. */
  destino: string;
  color: string;
  icono: string;
  saldoInicial: Centimos;
  archivada: boolean;
}

export interface Categoria {
  id: string;
  nombre: string;
  icono: string;
}

export type FuenteIngreso = 'rappi' | 'barberia' | 'otro';

interface MovimientoBase {
  id: string;
  /** Siempre positivo: el tipo indica si suma o resta. */
  monto: Centimos;
  fecha: Fecha;
  nota: string;
}

export interface Gasto extends MovimientoBase {
  tipo: 'gasto';
  cuentaId: string;
  categoriaId: string;
}

export interface Ingreso extends MovimientoBase {
  tipo: 'ingreso';
  cuentaId: string;
  fuente: FuenteIngreso;
  /** Une los ingresos que salieron de un mismo reparto automático. */
  repartoId?: string;
}

export interface Transferencia extends MovimientoBase {
  tipo: 'transferencia';
  cuentaOrigenId: string;
  cuentaDestinoId: string;
}

export type Movimiento = Gasto | Ingreso | Transferencia;

export type ParteReparto =
  | { tipo: 'porcentaje'; cuentaId: string; porcentaje: number }
  | { tipo: 'fijo'; cuentaId: string; monto: Centimos }
  | { tipo: 'resto'; cuentaId: string };

export interface ReglaReparto {
  id: string;
  fuente: FuenteIngreso;
  partes: ParteReparto[];
}

export interface Meta {
  id: string;
  nombre: string;
  objetivo: Centimos;
  /** Cuenta donde se junta el dinero: su saldo es el avance. */
  cuentaId: string;
}

/** Todo lo que guarda la app. También será el formato del respaldo JSON. */
export interface DatosApp {
  version: number;
  cuentas: Cuenta[];
  categorias: Categoria[];
  movimientos: Movimiento[];
  reglas: ReglaReparto[];
  metas: Meta[];
}
