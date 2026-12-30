import { Component, computed, linkedSignal, model } from '@angular/core';
import { IonInput, IonRange } from '@ionic/angular';
import { hexAHsv, Hsv, hsvAHex, leerHex } from '../utils/color';

/**
 * Círculo de colores: el ángulo es el tono y la distancia al centro, la intensidad.
 * No deja pasar el toque, porque arrastrar hacia abajo cerraría el formulario.
 */
@Component({
  selector: 'app-selector-color',
  imports: [IonInput, IonRange],
  template: `
    <div
      #circulo
      class="circulo"
      aria-hidden="true"
      (pointerdown)="circulo.setPointerCapture($event.pointerId); elegir($event, circulo)"
      (touchstart)="$event.stopPropagation()"
      (mousedown)="$event.stopPropagation()"
      (pointermove)="$event.buttons && elegir($event, circulo)"
    >
      <div class="sombra" [style.opacity]="1 - hsv().v"></div>
      <div
        class="marca"
        [style.left.%]="marca().x"
        [style.top.%]="marca().y"
        [style.background]="color()"
      ></div>
    </div>
    <ion-range
      label="Brillo"
      [min]="20"
      [max]="100"
      [value]="hsv().v * 100"
      (ionInput)="cambiar({ v: +$event.detail.value / 100 })"
    />
    <ion-input
      label="Código"
      class="ion-text-right"
      autocapitalize="off"
      [maxlength]="7"
      [value]="color()"
      (ionInput)="escribir($event.detail.value)"
    />
  `,
  styles: `
    :host {
      display: block;
      padding: 8px 4px;
    }

    .circulo {
      position: relative;
      width: min(100%, 220px);
      aspect-ratio: 1;
      margin: 0 auto 12px;
      border-radius: 50%;
      background:
        radial-gradient(closest-side, #fff, transparent),
        conic-gradient(from 90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
      /* Sin esto, arrastrar el dedo movería la pantalla. */
      touch-action: none;
      cursor: crosshair;
    }

    .sombra {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background: #000;
    }

    .marca {
      position: absolute;
      width: 28px;
      height: 28px;
      border: 3px solid #fff;
      border-radius: 50%;
      box-shadow: 0 0 4px rgba(0, 0, 0, 0.6);
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
  `,
})
export class SelectorColorComponent {
  readonly color = model.required<string>();

  /** Se conserva mientras dé el mismo color: un gris, por ejemplo, no recuerda su tono. */
  protected readonly hsv = linkedSignal<string, Hsv>({
    source: this.color,
    computation: (color, previo) =>
      previo && hsvAHex(previo.value) === color ? previo.value : hexAHsv(color),
  });

  protected readonly marca = computed(() => {
    const { h, s } = this.hsv();
    const angulo = (h * Math.PI) / 180;
    return { x: 50 + 50 * s * Math.cos(angulo), y: 50 + 50 * s * Math.sin(angulo) };
  });

  protected elegir(evento: PointerEvent, circulo: HTMLElement): void {
    const caja = circulo.getBoundingClientRect();
    const radio = caja.width / 2;
    const x = evento.clientX - caja.left - radio;
    const y = evento.clientY - caja.top - radio;
    this.cambiar({
      h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
      s: Math.min(1, Math.hypot(x, y) / radio),
    });
  }

  protected cambiar(cambio: Partial<Hsv>): void {
    const nuevo = { ...this.hsv(), ...cambio };
    this.hsv.set(nuevo);
    this.color.set(hsvAHex(nuevo));
  }

  protected escribir(texto: string | null | undefined): void {
    const color = leerHex(texto ?? '');
    if (color) this.color.set(color);
  }
}
