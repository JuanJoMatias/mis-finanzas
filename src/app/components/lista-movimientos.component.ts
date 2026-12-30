import { Component, computed, inject, input } from '@angular/core';
import { IonIcon, IonItem, IonLabel, IonList, IonNote } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { Movimiento } from '../models/finanzas.model';
import { MovimientoFormLauncher } from '../pages/movimientos/movimiento-form.component';
import { FUENTES, ICONOS_MOVIMIENTO } from '../pages/movimientos/opciones-movimiento';
import { DatosService } from '../services/datos.service';
import { formatearSoles } from '../utils/dinero';

/** Tarjeta con movimientos; al tocar uno se abre para editarlo. */
@Component({
  selector: 'app-lista-movimientos',
  imports: [IonIcon, IonItem, IonLabel, IonList, IonNote],
  template: `
    <ion-list [inset]="true">
      @for (fila of filas(); track fila.movimiento.id) {
        <ion-item [button]="true" [detail]="false" (click)="formulario.abrir(fila.movimiento)">
          <div slot="start" class="cuadro-icono">
            <ion-icon [name]="fila.icono" aria-hidden="true" />
          </div>
          <ion-label>
            <h2>{{ fila.titulo }}</h2>
            <p>{{ fila.detalle }}</p>
            @if (fila.movimiento.nota) {
              <p>{{ fila.movimiento.nota }}</p>
            }
          </ion-label>
          <ion-note slot="end" class="monto" [class]="fila.movimiento.tipo">{{
            fila.monto
          }}</ion-note>
        </ion-item>
      }
    </ion-list>
  `,
})
export class ListaMovimientosComponent {
  readonly movimientos = input.required<Movimiento[]>();

  private readonly datos = inject(DatosService);
  protected readonly formulario = inject(MovimientoFormLauncher);

  private readonly nombresCuenta = computed(
    () => new Map(this.datos.cuentas().map((c) => [c.id, c.nombre])),
  );
  private readonly categoriasPorId = computed(
    () => new Map(this.datos.categorias().map((c) => [c.id, c])),
  );
  protected readonly filas = computed(() => this.movimientos().map((m) => this.crearFila(m)));

  constructor() {
    addIcons(ICONOS_MOVIMIENTO);
  }

  /** Lo que muestra cada fila según el tipo de movimiento. */
  private crearFila(movimiento: Movimiento) {
    const cuenta = (id: string) => this.nombresCuenta().get(id) ?? 'Cuenta eliminada';
    const monto = formatearSoles(movimiento.monto);
    switch (movimiento.tipo) {
      case 'gasto': {
        const categoria = this.categoriasPorId().get(movimiento.categoriaId);
        return {
          movimiento,
          icono: categoria?.icono ?? 'ellipsis-horizontal',
          titulo: categoria?.nombre ?? 'Sin categoría',
          detalle: cuenta(movimiento.cuentaId),
          monto: `- ${monto}`,
        };
      }
      case 'ingreso': {
        const fuente = FUENTES.find((f) => f.id === movimiento.fuente);
        return {
          movimiento,
          icono: fuente?.icono ?? 'cash',
          titulo: `Ingreso: ${fuente?.nombre ?? 'Otro'}`,
          detalle: cuenta(movimiento.cuentaId) + (movimiento.repartoId ? ' · Reparto' : ''),
          monto: `+ ${monto}`,
        };
      }
      case 'transferencia':
        return {
          movimiento,
          icono: 'swap-horizontal',
          titulo: 'Transferencia',
          detalle: `${cuenta(movimiento.cuentaOrigenId)} → ${cuenta(movimiento.cuentaDestinoId)}`,
          monto,
        };
    }
  }
}
