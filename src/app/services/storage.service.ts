import { Injectable } from '@angular/core';
import { Drivers, Storage } from '@ionic/storage';
import { DatosApp } from '../models/finanzas.model';

const CLAVE = 'datos';

/** Datos del modo invitado, guardados solo en este dispositivo. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly db = new Storage({
    // Nombre interno: si cambia, la app no encontraría los datos ya guardados.
    name: 'mis-finanzas',
    driverOrder: [Drivers.IndexedDB, Drivers.LocalStorage],
  }).create();

  constructor() {
    // Pide al navegador que no borre los datos cuando falte espacio.
    void navigator.storage?.persist?.();
  }

  async leer(): Promise<DatosApp | null> {
    return (await this.db).get(CLAVE);
  }

  async guardar(datos: DatosApp): Promise<void> {
    await (await this.db).set(CLAVE, datos);
  }

  async borrar(): Promise<void> {
    await (await this.db).remove(CLAVE);
  }
}
