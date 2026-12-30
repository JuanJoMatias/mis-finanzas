import { inject, Injectable, signal } from '@angular/core';
import { firebaseConfig } from '../firebase.config';
import { crearDatosIniciales } from '../models/datos-iniciales';
import { DatosService } from './datos.service';
import type { Nube } from './nube';
import { StorageService } from './storage.service';

export interface Usuario {
  uid: string;
  nombre: string;
  correo: string;
}

/** Qué pasó con los datos al entrar. */
export type ResultadoEntrada = 'nueva' | 'subidos' | 'recuperados' | 'recuperados-y-locales';

/** Quedan cambios sin subir: cerrar sesión ahora los perdería. */
export class CambiosPorSubir extends Error {}

const SESION = 'cuadrate-sesion';
const INVITADO = 'cuadrate-invitado';

/** Entrar con Google, seguir como invitado y conectar los datos con la nube. */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly datos = inject(DatosService);
  private readonly storage = inject(StorageService);
  private nube: Promise<Nube> | null = null;
  private saliendo = false;

  readonly disponible = firebaseConfig !== null;
  readonly usuario = signal<Usuario | null>(null);
  readonly porSubir = signal(false);
  readonly errorNube = signal(false);

  /** Se ejecuta una vez, antes de mostrar la app. */
  async iniciar(): Promise<void> {
    if (this.disponible && localStorage.getItem(SESION)) {
      try {
        const usuario = await (await this.preparar()).usuarioActual();
        if (usuario) return await this.conectar(usuario, false);
        localStorage.removeItem(SESION);
      } catch (error) {
        console.error('No se pudo abrir la sesión', error);
        this.datos.errorCarga.set(true);
        return;
      }
    }
    await this.datos.cargar();
  }

  /** Primera vez: aún no eligió entre Google e invitado, ni tiene datos en el dispositivo. */
  debeElegir(): boolean {
    return (
      this.disponible &&
      !this.usuario() &&
      !localStorage.getItem(INVITADO) &&
      !this.datos.errorCarga() &&
      this.datos.cuentas().length === 0
    );
  }

  seguirComoInvitado(): void {
    localStorage.setItem(INVITADO, '1');
  }

  /** Conviene llamarla antes de mostrar el botón: si carga tarde, se bloquea la ventana de Google. */
  preparar(): Promise<Nube> {
    if (!firebaseConfig) return Promise.reject(new Error('Falta firebaseConfig'));
    const config = firebaseConfig;
    this.nube ??= import('./nube').then((m) => new m.Nube(config));
    this.nube.catch(() => (this.nube = null));
    return this.nube;
  }

  async entrar(): Promise<ResultadoEntrada> {
    const nube = await this.preparar();
    const usuario = await nube.entrar();
    const locales = this.datos.todo();
    const hayLocales = locales.cuentas.length > 0;
    const hayNube = await nube.tieneDatos(usuario.uid);
    if (!hayNube) await nube.subirTodo(usuario.uid, hayLocales ? locales : crearDatosIniciales());

    await this.conectar(usuario, true);
    localStorage.setItem(SESION, '1');
    if (hayNube) return hayLocales ? 'recuperados-y-locales' : 'recuperados';
    // El servidor ya confirmó la copia: dejar otra aquí confundiría al cerrar sesión.
    if (hayLocales) await this.storage.borrar();
    return hayLocales ? 'subidos' : 'nueva';
  }

  async salir(): Promise<void> {
    const nube = await this.preparar();
    if (!(await nube.terminarDeSubir(5000))) throw new CambiosPorSubir();
    this.saliendo = true;
    localStorage.removeItem(SESION);
    localStorage.removeItem(INVITADO);
    try {
      await nube.salir();
    } finally {
      this.reiniciar();
    }
  }

  /** Al entrar se espera al servidor; al reabrir basta la copia local, para que abra sin conexión. */
  private async conectar(
    usuario: { uid: string; displayName: string | null; email: string | null },
    esperarServidor: boolean,
  ): Promise<void> {
    const nube = await this.preparar();
    const { uid } = usuario;
    await new Promise<void>((listo, fallar) => {
      nube.escuchar(
        uid,
        ({ datos, porSubir, alDia }) => {
          if (esperarServidor && !alDia) return;
          esperarServidor = false;
          this.porSubir.set(porSubir);
          this.datos.recibir(datos, (antes, despues) => {
            // No se espera al servidor: sin conexión, se subirá después.
            nube.escribir(uid, antes, despues).catch((error) => {
              console.error('La nube rechazó un cambio', error);
              this.errorNube.set(true);
            });
          });
          listo();
        },
        (error) => {
          console.error('Se cortó la sincronización', error);
          this.errorNube.set(true);
          fallar(error);
        },
      );
    });
    this.usuario.set({
      uid,
      nombre: usuario.displayName ?? '',
      correo: usuario.email ?? '',
    });
    nube.alCerrarse(() => {
      if (this.saliendo) return;
      localStorage.removeItem(SESION);
      this.reiniciar();
    });
  }

  /** Volver a abrir la app es la forma más segura de no dejar datos de la sesión en memoria. */
  private reiniciar(): void {
    location.assign(document.baseURI);
  }
}
