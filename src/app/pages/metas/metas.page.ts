import { Component, inject } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { AvanceMetaComponent } from '../../components/avance-meta.component';
import { Meta } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { MetaFormComponent } from './meta-form.component';

@Component({
  selector: 'app-metas',
  imports: [
    AvanceMetaComponent,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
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
        <ion-title>Metas</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Nueva meta" (click)="abrir()">
            <ion-icon slot="icon-only" name="add" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="agrupado">
      @if (avances().length > 0) {
        <ion-list [inset]="true">
          @for (avance of avances(); track avance.meta.id) {
            <ion-item [button]="true" [detail]="false" (click)="abrir(avance.meta)">
              <app-avance-meta [avance]="avance" />
            </ion-item>
          }
        </ion-list>
        <p class="ayuda">
          El avance es el saldo de la cuenta de cada meta. Si dos metas usan la misma cuenta, se
          completa primero la que creaste antes.
        </p>
      } @else {
        <div class="vacio">
          <h2>Ponte una meta</h2>
          <p>Elige cuánto quieres juntar y en qué cuenta. La app te muestra cuánto falta.</p>
          <ion-button (click)="abrir()">Crear meta</ion-button>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .ayuda {
      margin: 0 20px;
      font-size: 14px;
      color: var(--ion-color-medium);
    }

    .vacio {
      padding: 64px 32px;
      text-align: center;

      p {
        color: var(--ion-color-medium);
      }
    }
  `,
})
export class MetasPage {
  private readonly modales = inject(ModalController);
  protected readonly avances = inject(DatosService).avances;

  constructor() {
    addIcons({ add });
  }

  protected async abrir(meta?: Meta): Promise<void> {
    const modal = await this.modales.create({
      component: MetaFormComponent,
      componentProps: { meta },
      presentingElement: document.querySelector<HTMLElement>('ion-router-outlet') ?? undefined,
    });
    await modal.present();
  }
}
