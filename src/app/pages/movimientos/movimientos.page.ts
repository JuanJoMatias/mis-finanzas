import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ListaMovimientosComponent } from '../../components/lista-movimientos.component';
import { SelectorMesComponent } from '../../components/selector-mes.component';
import { DatosService } from '../../services/datos.service';
import { hoy, nombreDia } from '../../utils/fechas';
import { agruparPorDia, filtrarMovimientos } from '../../utils/movimientos';

@Component({
  selector: 'app-movimientos',
  imports: [
    ListaMovimientosComponent,
    SelectorMesComponent,
    IonButton,
    IonContent,
    IonHeader,
    IonItem,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './movimientos.page.html',
  styleUrl: './movimientos.page.scss',
})
export class MovimientosPage {
  private readonly datos = inject(DatosService);

  protected readonly cuentas = this.datos.cuentas;
  protected readonly categorias = this.datos.categorias;

  protected readonly mes = signal(hoy().slice(0, 7));
  protected readonly cuentaId = signal<string | null>(null);
  protected readonly categoriaId = signal<string | null>(null);

  protected readonly hayFiltros = computed(() => !!this.cuentaId() || !!this.categoriaId());

  protected readonly dias = computed(() => {
    const filtrados = filtrarMovimientos(this.datos.movimientos(), {
      mes: this.mes(),
      cuentaId: this.cuentaId(),
      categoriaId: this.categoriaId(),
    });
    return agruparPorDia(filtrados).map((dia) => ({
      fecha: dia.fecha,
      titulo: nombreDia(dia.fecha),
      movimientos: dia.movimientos,
    }));
  });

  protected quitarFiltros(): void {
    this.cuentaId.set(null);
    this.categoriaId.set(null);
  }
}
