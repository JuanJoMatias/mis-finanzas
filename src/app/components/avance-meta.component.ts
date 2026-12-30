import { Component, input } from '@angular/core';
import { AvanceMeta } from '../utils/metas';
import { SolesPipe } from '../utils/dinero';

@Component({
  selector: 'app-avance-meta',
  imports: [SolesPipe],
  template: `
    <div class="fila">
      <span class="nombre">{{ avance().meta.nombre }}</span>
      <span>{{ avance().porcentaje }}%</span>
    </div>
    <div class="riel"><div class="barra" [style.width.%]="avance().porcentaje"></div></div>
    <div class="fila detalle">
      <span>{{ avance().ahorrado | soles }} de {{ avance().meta.objetivo | soles }}</span>
      <span>
        @if (avance().ahorrado === avance().meta.objetivo) {
          ¡Meta cumplida!
        } @else {
          Faltan {{ avance().meta.objetivo - avance().ahorrado | soles }}
        }
      </span>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      padding: 12px 0;
    }

    .fila {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0 12px;
    }

    .nombre {
      overflow-wrap: anywhere;
    }

    .riel {
      height: 10px;
      margin: 8px 0;
      border-radius: 5px;
      overflow: hidden;
      background: rgba(127, 127, 127, 0.2);
    }

    .barra {
      height: 100%;
      border-radius: 5px;
      background: var(--ion-color-primary);
    }

    .detalle {
      font-size: 14px;
      color: var(--ion-color-medium);
    }
  `,
})
export class AvanceMetaComponent {
  readonly avance = input.required<AvanceMeta>();
}
