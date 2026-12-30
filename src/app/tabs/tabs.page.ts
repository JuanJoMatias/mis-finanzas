import { Component, inject } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircle, home, pieChart, swapHorizontal, wallet } from 'ionicons/icons';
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
          <ion-icon name="add-circle" />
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
    .nuevo ion-icon {
      font-size: 44px;
      color: var(--ion-color-primary);
    }
  `,
})
export class TabsPage {
  protected readonly formulario = inject(MovimientoFormLauncher);

  constructor() {
    addIcons({ addCircle, home, pieChart, swapHorizontal, wallet });
  }
}
