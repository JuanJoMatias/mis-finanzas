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
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { FuenteIngreso, ParteReparto, ReglaReparto } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { leerSoles, SolesPipe } from '../../utils/dinero';
import { calcularReparto, validarPartes } from '../../utils/reparto';
import { FUENTES } from '../movimientos/opciones-movimiento';

/** Una parte tal como se escribe: el valor es texto hasta que se guarda. */
interface ParteEditable {
  cuentaId: string;
  tipo: ParteReparto['tipo'];
  valor: string;
}

const EJEMPLO = 10000;

@Component({
  selector: 'app-regla-form',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    SolesPipe,
  ],
  templateUrl: './regla-form.component.html',
  styleUrl: './regla-form.component.scss',
})
export class ReglaFormComponent implements OnInit {
  @Input({ required: true }) fuente!: FuenteIngreso;

  private readonly datos = inject(DatosService);
  private readonly modales = inject(ModalController);

  protected readonly montoEjemplo = EJEMPLO;
  protected readonly regla = signal<ReglaReparto | null>(null);
  protected readonly partes = signal<ParteEditable[]>([]);
  protected readonly error = signal('');

  /** Activas y también las archivadas que la regla ya usa, para poder cambiarlas. */
  protected readonly cuentas = computed(() => {
    const usadas = new Set(this.regla()?.partes.map((p) => p.cuentaId));
    return this.datos.cuentas().filter((c) => !c.archivada || usadas.has(c.id));
  });

  private readonly resultado = computed<ParteReparto[]>(() =>
    this.partes().map(({ cuentaId, tipo, valor }) => {
      switch (tipo) {
        case 'porcentaje':
          return { tipo, cuentaId, porcentaje: /^\d+$/.test(valor.trim()) ? Number(valor) : NaN };
        case 'fijo':
          return { tipo, cuentaId, monto: leerSoles(valor) ?? 0 };
        case 'resto':
          return { tipo, cuentaId };
      }
    }),
  );

  protected readonly pendiente = computed(() => {
    const archivada = this.cuentas().find(
      (c) => c.archivada && this.partes().some((p) => p.cuentaId === c.id),
    );
    return archivada
      ? `"${archivada.nombre}" está archivada: elige otra cuenta`
      : validarPartes(this.resultado());
  });

  protected readonly ejemplo = computed(() => {
    if (this.pendiente()) return null;
    const nombres = new Map(this.cuentas().map((c) => [c.id, c.nombre]));
    return calcularReparto(EJEMPLO, this.resultado())?.map((p) => ({
      ...p,
      nombre: nombres.get(p.cuentaId),
    }));
  });

  protected get nombreFuente(): string {
    return FUENTES.find((f) => f.id === this.fuente)?.nombre ?? '';
  }

  ngOnInit(): void {
    const regla = this.datos.reglas().find((r) => r.fuente === this.fuente) ?? null;
    this.regla.set(regla);
    if (!regla) {
      this.agregar();
      return;
    }
    this.partes.set(
      regla.partes.map((p) => ({
        cuentaId: p.cuentaId,
        tipo: p.tipo,
        valor:
          p.tipo === 'porcentaje'
            ? String(p.porcentaje)
            : p.tipo === 'fijo'
              ? (p.monto / 100).toFixed(2)
              : '',
      })),
    );
  }

  protected agregar(): void {
    this.partes.update((partes) => [...partes, { cuentaId: '', tipo: 'porcentaje', valor: '' }]);
  }

  protected cambiar(indice: number, cambio: Partial<ParteEditable>): void {
    this.partes.update((partes) => partes.map((p, i) => (i === indice ? { ...p, ...cambio } : p)));
  }

  protected quitar(indice: number): void {
    this.partes.update((partes) => partes.filter((_, i) => i !== indice));
  }

  protected cerrar(): void {
    this.modales.dismiss();
  }

  protected async guardar(): Promise<void> {
    if (this.pendiente()) return;
    await this.ejecutar(() =>
      this.datos.guardarRegla({
        id: this.regla()?.id ?? crypto.randomUUID(),
        fuente: this.fuente,
        partes: this.resultado(),
      }),
    );
  }

  protected async eliminar(regla: ReglaReparto): Promise<void> {
    await this.ejecutar(() => this.datos.eliminarRegla(regla.id));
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
