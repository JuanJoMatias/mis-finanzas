import {
  Component,
  computed,
  inject,
  Injectable,
  Input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { FuenteIngreso, Movimiento } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { leerSoles, SolesPipe } from '../../utils/dinero';
import { hoy } from '../../utils/fechas';
import { sugerirCuenta, usaCuenta } from '../../utils/movimientos';
import { calcularReparto, MontoRepartido } from '../../utils/reparto';
import { ICONOS_CUENTA } from '../cuentas/opciones-cuenta';
import { FUENTES, ICONOS_MOVIMIENTO, TIPOS_MOVIMIENTO } from './opciones-movimiento';

/** Registrar un gasto toma 3 toques: botón +, categoría y Guardar. La cuenta se propone sola. */
@Component({
  selector: 'app-movimiento-form',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToggle,
    IonToolbar,
    SolesPipe,
  ],
  templateUrl: './movimiento-form.component.html',
  styleUrl: './movimiento-form.component.scss',
})
export class MovimientoFormComponent implements OnInit {
  /** Sin movimiento, el formulario registra uno nuevo. */
  @Input() movimiento?: Movimiento;

  private readonly datos = inject(DatosService);
  private readonly modales = inject(ModalController);
  private readonly alertas = inject(AlertController);
  private readonly campoMonto = viewChild<IonInput>('campoMonto');

  protected readonly tipos = TIPOS_MOVIMIENTO;
  protected readonly fuentes = FUENTES;
  protected readonly categorias = this.datos.categorias;

  protected readonly tipo = signal<Movimiento['tipo']>('gasto');
  protected readonly monto = signal('');
  protected readonly categoriaId = signal<string | null>(null);
  protected readonly fuente = signal<FuenteIngreso | null>(null);
  protected readonly origenId = signal<string | null>(null);
  protected readonly destinoId = signal<string | null>(null);
  protected readonly fecha = signal(hoy());
  protected readonly nota = signal('');
  protected readonly error = signal('');
  protected readonly guardando = signal(false);

  protected readonly repartir = signal(true);
  /** Cuántas veces se aplica el monto fijo, por ejemplo el número de cortes. */
  protected readonly veces = signal(1);

  /** Cuenta que eligió la persona; mientras sea null se usa la propuesta. */
  private readonly cuentaElegida = signal<string | null>(null);

  /** Activas y, al editar, también las archivadas que ya usa el movimiento. */
  protected readonly cuentas = computed(() =>
    this.datos
      .cuentas()
      .filter((c) => !c.archivada || (this.movimiento && usaCuenta(this.movimiento, c.id))),
  );

  protected readonly cuentaId = computed(() => {
    const tipo = this.tipo();
    if (tipo === 'transferencia') return null;
    const detalle = tipo === 'gasto' ? this.categoriaId() : this.fuente();
    return (
      this.cuentaElegida() ?? sugerirCuenta(tipo, detalle, this.datos.movimientos(), this.cuentas())
    );
  });

  protected readonly montoInvalido = computed(
    () => this.monto().trim() !== '' && !leerSoles(this.monto()),
  );

  /** Regla que aplica a este ingreso. Al editar no se vuelve a repartir. */
  protected readonly regla = computed(() =>
    this.tipo() === 'ingreso' && !this.movimiento
      ? this.datos.reglas().find((r) => r.fuente === this.fuente())
      : undefined,
  );

  protected readonly tieneMontoFijo = computed(
    () => this.regla()?.partes.some((p) => p.tipo === 'fijo') ?? false,
  );

  protected readonly reparto = computed<{ partes: MontoRepartido[]; error: string } | null>(() => {
    const regla = this.regla();
    if (!regla || !this.repartir()) return null;
    const activas = new Set(this.cuentas().map((c) => c.id));
    if (regla.partes.some((p) => !activas.has(p.cuentaId))) {
      return { partes: [], error: 'Una cuenta de la regla está archivada. Cambia la regla.' };
    }
    const monto = leerSoles(this.monto());
    if (!monto) return { partes: [], error: '' };
    const partes = calcularReparto(monto, regla.partes, this.tieneMontoFijo() ? this.veces() : 1);
    return partes
      ? { partes, error: '' }
      : { partes: [], error: 'El monto no alcanza para la parte fija de la regla' };
  });

  /** El movimiento listo para guardar, o null si falta algún dato. */
  private readonly resultado = computed<Movimiento | null>(() => {
    const monto = leerSoles(this.monto());
    if (!monto || !this.fecha()) return null;
    const base = {
      id: this.movimiento?.id ?? '',
      monto,
      fecha: this.fecha(),
      nota: this.nota().trim(),
    };
    const cuentaId = this.cuentaId();
    switch (this.tipo()) {
      case 'gasto': {
        const categoriaId = this.categoriaId();
        return cuentaId && categoriaId ? { ...base, tipo: 'gasto', cuentaId, categoriaId } : null;
      }
      case 'ingreso': {
        const fuente = this.fuente();
        if (!cuentaId || !fuente) return null;
        const repartoId =
          this.movimiento?.tipo === 'ingreso' ? this.movimiento.repartoId : undefined;
        return { ...base, tipo: 'ingreso', cuentaId, fuente, ...(repartoId && { repartoId }) };
      }
      case 'transferencia': {
        const cuentaOrigenId = this.origenId();
        const cuentaDestinoId = this.destinoId();
        return cuentaOrigenId && cuentaDestinoId && cuentaOrigenId !== cuentaDestinoId
          ? { ...base, tipo: 'transferencia', cuentaOrigenId, cuentaDestinoId }
          : null;
      }
    }
  });

  protected readonly puedeGuardar = computed(() => {
    const reparto = this.reparto();
    return (
      !this.guardando() && this.resultado() !== null && (!reparto || reparto.partes.length > 0)
    );
  });

  constructor() {
    addIcons({ ...ICONOS_CUENTA, ...ICONOS_MOVIMIENTO });
  }

  ngOnInit(): void {
    const m = this.movimiento;
    if (!m) return;
    this.tipo.set(m.tipo);
    this.monto.set((m.monto / 100).toFixed(2));
    this.fecha.set(m.fecha);
    this.nota.set(m.nota);
    if (m.tipo === 'transferencia') {
      this.origenId.set(m.cuentaOrigenId);
      this.destinoId.set(m.cuentaDestinoId);
    } else {
      this.cuentaElegida.set(m.cuentaId);
      if (m.tipo === 'gasto') this.categoriaId.set(m.categoriaId);
      else this.fuente.set(m.fuente);
    }
  }

  ionViewDidEnter(): void {
    if (!this.movimiento) this.campoMonto()?.setFocus();
  }

  protected elegirTipo(tipo: unknown): void {
    this.tipo.set(tipo as Movimiento['tipo']);
    this.cuentaElegida.set(null);
  }

  protected cambiarVeces(cantidad: number): void {
    this.veces.update((veces) => Math.max(1, veces + cantidad));
  }

  protected nombreCuenta(id: string): string {
    return this.cuentas().find((c) => c.id === id)?.nombre ?? '';
  }

  protected elegirCuenta(id: string): void {
    this.cuentaElegida.set(id);
  }

  protected cerrar(): void {
    this.modales.dismiss();
  }

  protected async guardar(): Promise<void> {
    const resultado = this.resultado();
    if (!resultado || !this.puedeGuardar()) return;
    const reparto = this.reparto();
    if (reparto && resultado.tipo === 'ingreso') {
      const repartoId = crypto.randomUUID();
      await this.ejecutar(() =>
        this.datos.agregarMovimientos(
          reparto.partes.map((p) => ({ ...resultado, ...p, id: crypto.randomUUID(), repartoId })),
        ),
      );
      return;
    }
    await this.ejecutar(() =>
      this.datos.guardarMovimiento({ ...resultado, id: resultado.id || crypto.randomUUID() }),
    );
  }

  protected async eliminar(movimiento: Movimiento): Promise<void> {
    const repartoId = movimiento.tipo === 'ingreso' ? movimiento.repartoId : undefined;
    const alerta = await this.alertas.create({
      header: '¿Eliminar este movimiento?',
      message: 'El saldo de la cuenta se corregirá. No se puede deshacer.',
      buttons: [
        { text: repartoId ? 'Eliminar solo esta parte' : 'Eliminar', role: 'destructive' },
        ...(repartoId ? [{ text: 'Eliminar todo el reparto', role: 'reparto' }] : []),
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role === 'destructive') {
      await this.ejecutar(() => this.datos.eliminarMovimiento(movimiento.id));
    } else if (role === 'reparto' && repartoId) {
      await this.ejecutar(() => this.datos.eliminarReparto(repartoId));
    }
  }

  /** Cierra el formulario solo si el cambio se guardó. */
  private async ejecutar(accion: () => Promise<void>): Promise<void> {
    this.guardando.set(true);
    try {
      await accion();
      await this.modales.dismiss();
    } catch (error) {
      console.error(error);
      this.error.set('No se pudo guardar. Inténtalo otra vez.');
      this.guardando.set(false);
    }
  }
}

/** Abre el formulario desde el botón + o desde el historial. */
@Injectable({ providedIn: 'root' })
export class MovimientoFormLauncher {
  private readonly modales = inject(ModalController);

  async abrir(movimiento?: Movimiento): Promise<void> {
    const modal = await this.modales.create({
      component: MovimientoFormComponent,
      componentProps: { movimiento },
      presentingElement: document.querySelector<HTMLElement>('ion-router-outlet') ?? undefined,
    });
    await modal.present();
  }
}
