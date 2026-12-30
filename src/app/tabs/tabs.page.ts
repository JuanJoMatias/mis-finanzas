import { Component, inject } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, home, pieChart, swapHorizontal, wallet } from 'ionicons/icons';
import { MovimientoFormLauncher } from '../pages/movimientos/movimiento-form.component';

@Component({
  selector: 'app-tabs',
  imports: [IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="inicio">
          <ion-icon name="home" />
          <ion-label>Inicio</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="movimientos">
          <ion-icon name="swap-horizontal" />
          <ion-label>Movimientos</ion-label>
        </ion-tab-button>
        <ion-tab-button class="nuevo" aria-label="Nuevo movimiento" (click)="formulario.abrir()">
          <ion-icon name="add" />
        </ion-tab-button>
        <ion-tab-button tab="resumen">
          <ion-icon name="pie-chart" />
          <ion-label>Resumen</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="cuentas">
          <ion-icon name="wallet" />
          <ion-label>Cuentas</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    /* Flota sobre el contenido; variables.css deja espacio al final de cada pantalla. */
    ion-tab-bar {
      position: absolute;
      right: 12px;
      bottom: calc(10px + var(--ion-safe-area-bottom, 0px));
      left: 12px;
      max-width: 520px;
      height: 64px;
      margin: 0 auto;
      padding: 0 4px;
      border: 0;
      border-radius: 32px;
      box-shadow: 0 8px 28px rgba(0, 10, 46, 0.28);
      contain: none;
    }

    ion-tab-button {
      border-radius: 28px;
    }

    .nuevo ion-icon {
      width: 28px;
      height: 28px;
      padding: 10px;
      border-radius: 17px;
      color: var(--marca-principal);
      background: var(--marca-acento);
    }
  `,
})
export class TabsPage {
  protected readonly formulario = inject(MovimientoFormLauncher);

  constructor() {
    addIcons({ add, home, pieChart, swapHorizontal, wallet });
  }
}
