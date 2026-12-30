import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRouterLink,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cloud, flag, gitBranch, save } from 'ionicons/icons';
import { Cuenta } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { SesionService } from '../../services/sesion.service';
import { colorSobre } from '../../utils/color';
import { SolesPipe } from '../../utils/dinero';
import { CuentaFormComponent } from './cuenta-form.component';
import { ICONOS_CUENTA } from './opciones-cuenta';

@Component({
  selector: 'app-cuentas',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    SolesPipe,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonRouterLink,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './cuentas.page.html',
  styleUrl: './cuentas.page.scss',
})
export class CuentasPage {
  private readonly datos = inject(DatosService);
  protected readonly sesion = inject(SesionService);
  private readonly modales = inject(ModalController);

  protected readonly colorSobre = colorSobre;
  protected readonly saldos = this.datos.saldos;
  protected readonly verArchivadas = signal(false);
  protected readonly archivadas = computed(() => this.datos.cuentas().filter((c) => c.archivada));
  protected readonly grupos = computed(() =>
    Object.values(this.datos.grupos()).filter((g) => g.cuentas.length > 0),
  );

  constructor() {
    addIcons({ add, cloud, flag, gitBranch, save, ...ICONOS_CUENTA });
  }

  protected async abrir(cuenta?: Cuenta): Promise<void> {
    const modal = await this.modales.create({
      component: CuentaFormComponent,
      componentProps: { cuenta },
      presentingElement: document.querySelector<HTMLElement>('ion-router-outlet') ?? undefined,
    });
    await modal.present();
  }
}
