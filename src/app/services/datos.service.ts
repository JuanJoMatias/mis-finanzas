import { computed, inject, Injectable, signal } from '@angular/core';
import { crearDatosIniciales } from '../models/datos-iniciales';
import { Cuenta, DatosApp, Meta, Movimiento, ReglaReparto } from '../models/finanzas.model';
import { calcularAvances } from '../utils/metas';
import { usaCuenta } from '../utils/movimientos';
import { migrar } from '../utils/respaldo';
import { agruparCuentas, calcularSaldos } from '../utils/saldos';
import { StorageService } from './storage.service';

type Coleccion = 'cuentas' | 'movimientos' | 'reglas' | 'metas';

/** Datos de la app en memoria (signals). Cada cambio se guarda antes de mostrarse. */
@Injectable({ providedIn: 'root' })
export class DatosService {
  private readonly storage = inject(StorageService);
  private readonly datos = signal<DatosApp>(crearDatosIniciales());
  private cargado = false;
  private cola: Promise<void> = Promise.resolve();
  /** Dónde se guarda cada cambio: en el dispositivo o, con sesión abierta, en la nube. */
  private guardar: (antes: DatosApp, despues: DatosApp) => Promise<void> | void = (_, despues) =>
    this.storage.guardar(despues);

  /** Copia completa, para el respaldo. */
  readonly todo = this.datos.asReadonly();
  readonly errorCarga = signal(false);
  readonly cuentas = computed(() => this.datos().cuentas);
  readonly categorias = computed(() => this.datos().categorias);
  readonly movimientos = computed(() => this.datos().movimientos);
  readonly reglas = computed(() => this.datos().reglas);
  readonly saldos = computed(() => calcularSaldos(this.cuentas(), this.movimientos()));
  readonly avances = computed(() => calcularAvances(this.datos().metas, this.saldos()));
  readonly grupos = computed(() => agruparCuentas(this.cuentas(), this.saldos()));

  /** Muestra los datos que llegan de la nube; desde entonces los cambios se guardan ahí. */
  recibir(datos: DatosApp, guardar: (antes: DatosApp, despues: DatosApp) => void): void {
    try {
      this.datos.set(migrar(datos));
      this.guardar = guardar;
      this.cargado = true;
    } catch (error) {
      console.error('La nube tiene datos de una versión más nueva', error);
      this.cargado = false;
      this.errorCarga.set(true);
    }
  }

  /** Abre los datos del dispositivo (modo invitado). */
  async cargar(): Promise<void> {
    try {
      const guardados = await this.storage.leer();
      if (guardados) this.datos.set(migrar(guardados));
      this.cargado = true;
    } catch (error) {
      console.error('No se pudieron leer los datos', error);
      this.errorCarga.set(true);
    }
  }

  guardarCuenta(cuenta: Cuenta): Promise<void> {
    return this.guardarEn('cuentas', cuenta);
  }

  /** Una cuenta con movimientos, reglas o metas no se elimina: se archiva para no perder el historial. */
  cuentaEnUso(id: string): boolean {
    return cuentaTieneUso(this.datos(), id);
  }

  eliminarCuenta(id: string): Promise<void> {
    return this.cambiar((datos) => {
      if (cuentaTieneUso(datos, id)) throw new Error('La cuenta está en uso');
      return { ...datos, cuentas: datos.cuentas.filter((c) => c.id !== id) };
    });
  }

  guardarMovimiento(movimiento: Movimiento): Promise<void> {
    return this.guardarEn('movimientos', movimiento);
  }

  /** Guarda todas las partes de un reparto a la vez: o entran todas o ninguna. */
  agregarMovimientos(nuevos: Movimiento[]): Promise<void> {
    return this.cambiar((datos) => ({ ...datos, movimientos: [...datos.movimientos, ...nuevos] }));
  }

  eliminarReparto(repartoId: string): Promise<void> {
    return this.cambiar((datos) => ({
      ...datos,
      movimientos: datos.movimientos.filter(
        (m) => m.tipo !== 'ingreso' || m.repartoId !== repartoId,
      ),
    }));
  }

  eliminarMovimiento(id: string): Promise<void> {
    return this.cambiar((datos) => ({
      ...datos,
      movimientos: datos.movimientos.filter((m) => m.id !== id),
    }));
  }

  guardarRegla(regla: ReglaReparto): Promise<void> {
    return this.guardarEn('reglas', regla);
  }

  eliminarRegla(id: string): Promise<void> {
    return this.cambiar((datos) => ({
      ...datos,
      reglas: datos.reglas.filter((r) => r.id !== id),
    }));
  }

  guardarMeta(meta: Meta): Promise<void> {
    return this.guardarEn('metas', meta);
  }

  eliminarMeta(id: string): Promise<void> {
    return this.cambiar((datos) => ({ ...datos, metas: datos.metas.filter((m) => m.id !== id) }));
  }

  /** Cambia todos los datos por los de un respaldo ya revisado. */
  reemplazarTodo(datos: DatosApp): Promise<void> {
    return this.cambiar(() => datos);
  }

  /** Reemplaza el elemento con el mismo id o, si no existe, lo agrega. */
  private guardarEn<T extends { id: string }>(coleccion: Coleccion, nuevo: T): Promise<void> {
    return this.cambiar((datos) => {
      const lista = datos[coleccion] as { id: string }[];
      const existe = lista.some((item) => item.id === nuevo.id);
      return {
        ...datos,
        [coleccion]: existe
          ? lista.map((item) => (item.id === nuevo.id ? nuevo : item))
          : [...lista, nuevo],
      };
    });
  }

  /** Aplica los cambios de uno en uno, para que dos seguidos no se pisen. */
  private cambiar(cambio: (datos: DatosApp) => DatosApp): Promise<void> {
    const resultado = this.cola.then(async () => {
      if (!this.cargado) {
        // Evita sobrescribir datos que existen pero no se pudieron leer.
        throw new Error('Los datos no están cargados');
      }
      const antes = this.datos();
      const nuevos = cambio(antes);
      await this.guardar(antes, nuevos);
      this.datos.set(nuevos);
    });
    this.cola = resultado.catch(() => undefined);
    return resultado;
  }
}

function cuentaTieneUso(datos: DatosApp, id: string): boolean {
  return (
    datos.movimientos.some((m) => usaCuenta(m, id)) ||
    datos.reglas.some((r) => r.partes.some((p) => p.cuentaId === id)) ||
    datos.metas.some((m) => m.cuentaId === id)
  );
}
