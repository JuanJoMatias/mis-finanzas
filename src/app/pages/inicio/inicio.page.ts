import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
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
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowDown, arrowUp } from 'ionicons/icons';
import { AvanceMetaComponent } from '../../components/avance-meta.component';
import { ListaMovimientosComponent } from '../../components/lista-movimientos.component';
import { LogoComponent } from '../../components/logo.component';
import { DatosService } from '../../services/datos.service';
import { SolesPipe } from '../../utils/dinero';
import { colorSobre } from '../../utils/color';
import { hoy, nombreMes } from '../../utils/fechas';
import { agruparPorDia } from '../../utils/movimientos';
import { resumirMes } from '../../utils/resumen';
import { ICONOS_CUENTA } from '../cuentas/opciones-cuenta';

@Component({
  selector: 'app-inicio',
  imports: [
    AvanceMetaComponent,
    ListaMovimientosComponent,
    LogoComponent,
    RouterLink,
    SolesPipe,
    IonButton,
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
  templateUrl: './inicio.page.html',
  styleUrl: './inicio.page.scss',
})
export class InicioPage {
  private readonly datos = inject(DatosService);
  private readonly mes = signal(hoy().slice(0, 7));

  protected readonly saldos = this.datos.saldos;
  protected readonly grupos = this.datos.grupos;
  protected readonly gruposConCuentas = computed(() =>
    Object.values(this.grupos()).filter((g) => g.cuentas.length > 0),
  );
  protected readonly avances = this.datos.avances;
  protected readonly colorSobre = colorSobre;
  protected readonly ultimos = computed(() =>
    agruparPorDia(this.datos.movimientos())
      .flatMap((dia) => dia.movimientos)
      .slice(0, 4),
  );
  protected readonly tituloMes = computed(() => nombreMes(this.mes()));
  protected readonly resumen = computed(() =>
    resumirMes(this.datos.movimientos(), this.datos.cuentas(), this.mes(), 'propio'),
  );

  constructor() {
    addIcons({ ...ICONOS_CUENTA, arrowDown, arrowUp });
  }

  /** Al volver a la pestaña, por si cambió el mes con la app abierta. */
  ionViewWillEnter(): void {
    this.mes.set(hoy().slice(0, 7));
  }
}
