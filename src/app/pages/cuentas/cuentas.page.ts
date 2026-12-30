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
import { add, gitBranch } from 'ionicons/icons';
import { Cuenta } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { SolesPipe } from '../../utils/dinero';
import { CuentaFormComponent } from './cuenta-form.component';
import { ICONOS_CUENTA } from './opciones-cuenta';

interface Grupo {
  titulo: string;
  cuentas: Cuenta[];
  total: number;
}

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
  private readonly modales = inject(ModalController);

  protected readonly saldos = this.datos.saldos;
  protected readonly verArchivadas = signal(false);
  protected readonly archivadas = computed(() => this.datos.cuentas().filter((c) => c.archivada));
  protected readonly grupos = computed<Grupo[]>(() => {
    const activas = this.datos.cuentas().filter((c) => !c.archivada);
    return [
      this.crearGrupo(
        'Mi dinero',
        activas.filter((c) => c.tipo !== 'terceros'),
      ),
      this.crearGrupo(
        'Dinero de terceros',
        activas.filter((c) => c.tipo === 'terceros'),
      ),
    ].filter((grupo) => grupo.cuentas.length > 0);
  });

  constructor() {
    addIcons({ add, gitBranch, ...ICONOS_CUENTA });
  }

  protected async abrir(cuenta?: Cuenta): Promise<void> {
    const modal = await this.modales.create({
      component: CuentaFormComponent,
      componentProps: { cuenta },
      presentingElement: document.querySelector<HTMLElement>('ion-router-outlet') ?? undefined,
    });
    await modal.present();
  }

  private crearGrupo(titulo: string, cuentas: Cuenta[]): Grupo {
    const total = cuentas.reduce((suma, c) => suma + (this.saldos().get(c.id) ?? 0), 0);
    return { titulo, cuentas, total };
  }
}
