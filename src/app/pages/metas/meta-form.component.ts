import { Component, computed, inject, Input, OnInit, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { Meta } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { leerSoles } from '../../utils/dinero';

@Component({
  selector: 'app-meta-form',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button (click)="cerrar()">Cancelar</ion-button>
        </ion-buttons>
        <ion-title>{{ meta ? 'Editar meta' : 'Nueva meta' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button [strong]="true" [disabled]="!resultado()" (click)="guardar()">
            Guardar
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="agrupado">
      <ion-list [inset]="true">
        <ion-item>
          <ion-input
            label="Nombre"
            labelPlacement="stacked"
            placeholder="Ej. Viaje"
            autocapitalize="sentences"
            [maxlength]="40"
            [value]="nombre()"
            (ionInput)="nombre.set($event.detail.value ?? '')"
          />
        </ion-item>
        <ion-item>
          <ion-input
            class="ion-text-right"
            label="Objetivo (S/)"
            inputmode="decimal"
            placeholder="0.00"
            [maxlength]="12"
            [value]="objetivo()"
            (ionInput)="objetivo.set($event.detail.value ?? '')"
          />
        </ion-item>
        <ion-item>
          <ion-select
            label="Cuenta"
            placeholder="Elegir"
            interface="action-sheet"
            cancelText="Cancelar"
            [value]="cuentaId()"
            (ionChange)="cuentaId.set($event.detail.value)"
          >
            @for (c of cuentas(); track c.id) {
              <ion-select-option [value]="c.id">{{ c.nombre }}</ion-select-option>
            }
          </ion-select>
        </ion-item>
      </ion-list>

      @if (cuentas().length === 0) {
        <p class="aviso">Primero crea una cuenta donde guardar el ahorro.</p>
      } @else if (objetivo().trim() && !leerSoles(objetivo())) {
        <p class="aviso error">Escribe un monto mayor que cero, como 500 o 20.50</p>
      }
      @if (error()) {
        <p class="aviso error" role="alert">{{ error() }}</p>
      }

      @if (meta; as actual) {
        <ion-list [inset]="true">
          <ion-item [button]="true" [detail]="false" (click)="eliminar(actual)">
            <ion-label color="danger">Eliminar meta</ion-label>
          </ion-item>
        </ion-list>
      }
    </ion-content>
  `,
  styles: `
    .aviso {
      margin: 0 20px;
      text-align: center;
      font-size: 14px;
      color: var(--ion-color-medium);
    }

    .error {
      color: var(--ion-color-danger);
    }
  `,
})
export class MetaFormComponent implements OnInit {
  /** Sin meta, el formulario crea una nueva. */
  @Input() meta?: Meta;

  private readonly datos = inject(DatosService);
  private readonly modales = inject(ModalController);

  protected readonly leerSoles = leerSoles;
  protected readonly nombre = signal('');
  protected readonly objetivo = signal('');
  protected readonly cuentaId = signal('');
  protected readonly error = signal('');

  protected readonly cuentas = computed(() =>
    this.datos.cuentas().filter((c) => !c.archivada || c.id === this.meta?.cuentaId),
  );

  protected readonly resultado = computed(() => {
    const nombre = this.nombre().trim();
    const objetivo = leerSoles(this.objetivo());
    const cuentaId = this.cuentaId();
    return nombre && objetivo && cuentaId ? { nombre, objetivo, cuentaId } : null;
  });

  ngOnInit(): void {
    if (!this.meta) return;
    this.nombre.set(this.meta.nombre);
    this.objetivo.set((this.meta.objetivo / 100).toFixed(2));
    this.cuentaId.set(this.meta.cuentaId);
  }

  protected cerrar(): void {
    this.modales.dismiss();
  }

  protected async guardar(): Promise<void> {
    const resultado = this.resultado();
    if (!resultado) return;
    await this.ejecutar(() =>
      this.datos.guardarMeta({ id: this.meta?.id ?? crypto.randomUUID(), ...resultado }),
    );
  }

  protected async eliminar(meta: Meta): Promise<void> {
    await this.ejecutar(() => this.datos.eliminarMeta(meta.id));
  }

  private async ejecutar(accion: () => Promise<void>): Promise<void> {
    try {
      await accion();
      await this.modales.dismiss();
    } catch (error) {
      console.error(error);
      this.error.set('No se pudo guardar. Inténtalo otra vez.');
    }
  }
}
