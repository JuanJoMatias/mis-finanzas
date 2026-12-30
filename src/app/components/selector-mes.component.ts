import { Component, computed, model } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, chevronForward } from 'ionicons/icons';
import { moverMes, nombreMes } from '../utils/fechas';

@Component({
  selector: 'app-selector-mes',
  imports: [IonButton, IonIcon],
  template: `
    <ion-button fill="clear" aria-label="Mes anterior" (click)="cambiar(-1)">
      <ion-icon slot="icon-only" name="chevron-back" />
    </ion-button>
    <strong aria-live="polite">{{ titulo() }}</strong>
    <ion-button fill="clear" aria-label="Mes siguiente" (click)="cambiar(1)">
      <ion-icon slot="icon-only" name="chevron-forward" />
    </ion-button>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 8px;
    }
  `,
})
export class SelectorMesComponent {
  /** 'YYYY-MM' */
  readonly mes = model.required<string>();
  protected readonly titulo = computed(() => nombreMes(this.mes()));

  constructor() {
    addIcons({ chevronBack, chevronForward });
  }

  protected cambiar(cantidad: number): void {
    this.mes.update((mes) => moverMes(mes, cantidad));
  }
}
