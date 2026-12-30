import { Component, computed, input } from '@angular/core';
import { Centimos } from '../models/finanzas.model';
import { SolesPipe } from '../utils/dinero';

export interface Barra {
  id: string;
  nombre: string;
  monto: Centimos;
  color?: 'gasto' | 'ingreso';
}

/** Barras horizontales con el monto escrito: el valor nunca depende solo del color o del largo. */
@Component({
  selector: 'app-barras',
  imports: [SolesPipe],
  template: `
    <ul>
      @for (fila of filas(); track fila.id) {
        <li>
          <div class="texto">
            <span class="nombre">{{ fila.nombre }}</span>
            @if (conPorcentaje()) {
              <span class="porcentaje">{{ fila.porcentaje }}%</span>
            }
            <span class="monto">{{ fila.monto | soles }}</span>
          </div>
          <div class="barra" [class]="fila.color ?? 'gasto'" [style.width.%]="fila.ancho"></div>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      margin: 16px;
      padding: 6px 16px;
      list-style: none;
      border-radius: 10px;
      background: var(--ion-item-background, #fff);
    }

    li {
      padding: 10px 0;
    }

    .texto {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 6px;
    }

    .nombre {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .porcentaje {
      font-size: 14px;
      color: var(--ion-color-medium);
    }

    .monto {
      font-variant-numeric: tabular-nums;
    }

    .barra {
      height: 8px;
      min-width: 2px;
      border-radius: 0 4px 4px 0;
    }

    .gasto {
      background: var(--color-gasto);
    }

    .ingreso {
      background: var(--color-ingreso);
    }
  `,
})
export class BarrasComponent {
  readonly barras = input.required<Barra[]>();
  readonly conPorcentaje = input(false);

  protected readonly filas = computed(() => {
    const barras = this.barras();
    const mayor = Math.max(...barras.map((b) => b.monto), 1);
    const total = barras.reduce((suma, b) => suma + b.monto, 0) || 1;
    return barras.map((b) => {
      const porcentaje = Math.round((b.monto / total) * 100);
      return {
        ...b,
        ancho: (b.monto / mayor) * 100,
        porcentaje: porcentaje === 0 && b.monto > 0 ? '<1' : porcentaje,
      };
    });
  });
}
