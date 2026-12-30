import { Component, computed, inject, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Barra, BarrasComponent } from '../../components/barras.component';
import { SelectorMesComponent } from '../../components/selector-mes.component';
import { DatosService } from '../../services/datos.service';
import { SolesPipe } from '../../utils/dinero';
import { hoy } from '../../utils/fechas';
import { Parte, resumirMes } from '../../utils/resumen';

@Component({
  selector: 'app-resumen',
  imports: [
    BarrasComponent,
    SelectorMesComponent,
    SolesPipe,
    IonContent,
    IonHeader,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './resumen.page.html',
  styleUrl: './resumen.page.scss',
})
export class ResumenPage {
  private readonly datos = inject(DatosService);

  protected readonly mes = signal(hoy().slice(0, 7));
  private readonly duenoElegido = signal<'propio' | 'terceros'>('propio');

  protected readonly hayTerceros = computed(() =>
    this.datos.cuentas().some((c) => c.tipo === 'terceros'),
  );
  protected readonly dueno = computed(() => (this.hayTerceros() ? this.duenoElegido() : 'propio'));
  protected readonly resumen = computed(() =>
    resumirMes(this.datos.movimientos(), this.datos.cuentas(), this.mes(), this.dueno()),
  );

  protected readonly comparacion = computed<Barra[]>(() => [
    { id: 'ingresos', nombre: 'Ingresos', monto: this.resumen().ingresos, color: 'ingreso' },
    { id: 'gastos', nombre: 'Gastos', monto: this.resumen().gastos, color: 'gasto' },
  ]);
  protected readonly categorias = computed(() =>
    this.ponerNombres(this.resumen().porCategoria, this.datos.categorias(), 'Sin categoría'),
  );
  protected readonly cuentas = computed(() =>
    this.ponerNombres(this.resumen().porCuenta, this.datos.cuentas(), 'Cuenta eliminada'),
  );

  protected elegirDueno(valor: unknown): void {
    this.duenoElegido.set(valor as 'propio' | 'terceros');
  }

  private ponerNombres(
    partes: Parte[],
    lista: { id: string; nombre: string }[],
    sinNombre: string,
  ): Barra[] {
    const nombres = new Map(lista.map((item) => [item.id, item.nombre]));
    return partes.map((p) => ({ ...p, nombre: nombres.get(p.id) ?? sinNombre }));
  }
}
