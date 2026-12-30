import { Component, computed, inject } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { FuenteIngreso, ParteReparto } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { formatearSoles } from '../../utils/dinero';
import { FUENTES, ICONOS_MOVIMIENTO } from '../movimientos/opciones-movimiento';
import { ReglaFormComponent } from './regla-form.component';

@Component({
  selector: 'app-reparto',
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/cuentas" text="Cuentas" />
        </ion-buttons>
        <ion-title>Reparto</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="agrupado">
      <p class="ayuda">
        Al registrar un ingreso, la app lo divide entre tus cuentas según estas reglas.
      </p>
      <ion-list [inset]="true">
        @for (fila of filas(); track fila.fuente.id) {
          <ion-item [button]="true" (click)="abrir(fila.fuente.id)">
            <ion-icon slot="start" [name]="fila.fuente.icono" aria-hidden="true" />
            <ion-label class="ion-text-wrap">
              <h2>{{ fila.fuente.nombre }}</h2>
              <p>{{ fila.resumen }}</p>
            </ion-label>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: `
    .ayuda {
      margin: 20px 20px 0;
      font-size: 15px;
      color: var(--ion-color-medium);
    }
  `,
})
export class RepartoPage {
  private readonly datos = inject(DatosService);
  private readonly modales = inject(ModalController);

  protected readonly filas = computed(() =>
    FUENTES.map((fuente) => {
      const regla = this.datos.reglas().find((r) => r.fuente === fuente.id);
      return {
        fuente,
        resumen: regla ? regla.partes.map((p) => this.describir(p)).join(' · ') : 'Sin reparto',
      };
    }),
  );

  constructor() {
    addIcons(ICONOS_MOVIMIENTO);
  }

  protected async abrir(fuente: FuenteIngreso): Promise<void> {
    const modal = await this.modales.create({
      component: ReglaFormComponent,
      componentProps: { fuente },
      presentingElement: document.querySelector<HTMLElement>('ion-router-outlet') ?? undefined,
    });
    await modal.present();
  }

  private describir(parte: ParteReparto): string {
    const cuenta = this.datos.cuentas().find((c) => c.id === parte.cuentaId)?.nombre ?? '';
    switch (parte.tipo) {
      case 'porcentaje':
        return `${parte.porcentaje}% ${cuenta}`;
      case 'fijo':
        return `${formatearSoles(parte.monto)} ${cuenta}`;
      case 'resto':
        return `Resto a ${cuenta}`;
    }
  }
}
