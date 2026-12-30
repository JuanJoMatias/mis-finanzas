import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBack, chevronForward } from 'ionicons/icons';
import { Movimiento } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { formatearSoles } from '../../utils/dinero';
import { hoy, moverMes, nombreDia, nombreMes } from '../../utils/fechas';
import { agruparPorDia, filtrarMovimientos } from '../../utils/movimientos';
import { MovimientoFormLauncher } from './movimiento-form.component';
import { FUENTES, ICONOS_MOVIMIENTO } from './opciones-movimiento';

@Component({
  selector: 'app-movimientos',
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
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
  protected readonly formulario = inject(MovimientoFormLauncher);

  protected readonly cuentas = this.datos.cuentas;
  protected readonly categorias = this.datos.categorias;

  protected readonly mes = signal(hoy().slice(0, 7));
  protected readonly cuentaId = signal<string | null>(null);
  protected readonly categoriaId = signal<string | null>(null);

  protected readonly tituloMes = computed(() => nombreMes(this.mes()));
  protected readonly hayFiltros = computed(() => !!this.cuentaId() || !!this.categoriaId());

  private readonly nombresCuenta = computed(
    () => new Map(this.cuentas().map((c) => [c.id, c.nombre])),
  );
  private readonly categoriasPorId = computed(
    () => new Map(this.categorias().map((c) => [c.id, c])),
  );

  protected readonly dias = computed(() => {
    const filtrados = filtrarMovimientos(this.datos.movimientos(), {
      mes: this.mes(),
      cuentaId: this.cuentaId(),
      categoriaId: this.categoriaId(),
    });
    return agruparPorDia(filtrados).map((dia) => ({
      fecha: dia.fecha,
      titulo: nombreDia(dia.fecha),
      filas: dia.movimientos.map((m) => this.crearFila(m)),
    }));
  });

  constructor() {
    addIcons({ chevronBack, chevronForward, ...ICONOS_MOVIMIENTO });
  }

  protected cambiarMes(cantidad: number): void {
    this.mes.update((mes) => moverMes(mes, cantidad));
  }

  protected quitarFiltros(): void {
    this.cuentaId.set(null);
    this.categoriaId.set(null);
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
