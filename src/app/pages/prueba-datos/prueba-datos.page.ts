import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { DatosService } from '../../services/datos.service';

/** Pantalla temporal para comprobar el almacenamiento. La Fase 2 la reemplaza por Cuentas. */
@Component({
  selector: 'app-prueba-datos',
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonNote,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Cuentas</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content color="light">
      <ion-list [inset]="true">
        <ion-list-header>Prueba de almacenamiento</ion-list-header>
        @for (cuenta of datos.cuentas(); track cuenta.id) {
          <ion-item>
            <ion-label>{{ cuenta.nombre }}</ion-label>
            <ion-note slot="end">S/ {{ (cuenta.saldoInicial / 100).toFixed(2) }}</ion-note>
          </ion-item>
        } @empty {
          <ion-item><ion-label>Sin cuentas guardadas</ion-label></ion-item>
        }
      </ion-list>
      <div class="ion-padding">
        <ion-button expand="block" (click)="agregar()">Agregar cuenta de prueba</ion-button>
        <ion-button expand="block" fill="clear" color="danger" (click)="datos.reiniciar()">
          Borrar todo
        </ion-button>
      </div>
    </ion-content>
  `,
})
export class PruebaDatosPage {
  protected readonly datos = inject(DatosService);

  protected agregar(): Promise<void> {
    return this.datos.guardarCuenta({
      id: crypto.randomUUID(),
      nombre: `Cuenta ${this.datos.cuentas().length + 1}`,
      entidad: 'Prueba',
      tipo: 'debito',
      destino: 'Prueba',
      color: '#3880ff',
      icono: 'wallet',
      saldoInicial: 1050,
      archivada: false,
    });
  }
}
