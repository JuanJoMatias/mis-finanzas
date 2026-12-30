import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { Cuenta, TipoCuenta } from '../../models/finanzas.model';
import { DatosService } from '../../services/datos.service';
import { SelectorColorComponent } from '../../components/selector-color.component';
import { colorSobre } from '../../utils/color';
import { leerSoles } from '../../utils/dinero';
import { COLORES_CUENTA, ICONOS_CUENTA, TIPOS_CUENTA } from './opciones-cuenta';

@Component({
  selector: 'app-cuenta-form',
  imports: [
    ReactiveFormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    SelectorColorComponent,
  ],
  templateUrl: './cuenta-form.component.html',
  styleUrl: './cuenta-form.component.scss',
})
export class CuentaFormComponent implements OnInit {
  /** Sin cuenta, el formulario crea una nueva. */
  @Input() cuenta?: Cuenta;

  private readonly datos = inject(DatosService);
  private readonly modales = inject(ModalController);
  private readonly alertas = inject(AlertController);

  protected readonly tipos = TIPOS_CUENTA;
  protected readonly colores = COLORES_CUENTA;
  protected readonly iconos = Object.keys(ICONOS_CUENTA);
  protected readonly error = signal('');
  protected readonly paleta = signal(false);
  protected readonly colorSobre = colorSobre;

  protected readonly form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    entidad: new FormControl('', { nonNullable: true }),
    destino: new FormControl('', { nonNullable: true }),
    tipo: new FormControl<TipoCuenta>('debito', { nonNullable: true }),
    saldo: new FormControl('', {
      nonNullable: true,
      validators: (control) =>
        control.value === '' || leerSoles(control.value) !== null ? null : { monto: true },
    }),
    color: new FormControl(COLORES_CUENTA[0].valor, { nonNullable: true }),
    icono: new FormControl('card', { nonNullable: true }),
  });

  ngOnInit(): void {
    if (this.cuenta) {
      const { saldoInicial, ...resto } = this.cuenta;
      this.form.patchValue({ ...resto, saldo: (saldoInicial / 100).toFixed(2) });
    }
  }

  protected esColorLibre(): boolean {
    return !this.colores.some((c) => c.valor === this.form.controls.color.value);
  }

  protected cerrar(): void {
    this.modales.dismiss();
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) return;
    const valor = this.form.getRawValue();
    await this.ejecutar(() =>
      this.datos.guardarCuenta({
        id: this.cuenta?.id ?? crypto.randomUUID(),
        nombre: valor.nombre.trim(),
        entidad: valor.entidad.trim(),
        destino: valor.destino.trim(),
        tipo: valor.tipo,
        color: valor.color,
        icono: valor.icono,
        saldoInicial: leerSoles(valor.saldo) ?? 0,
        archivada: this.cuenta?.archivada ?? false,
      }),
    );
  }

  protected async cambiarArchivada(cuenta: Cuenta): Promise<void> {
    await this.ejecutar(() =>
      this.datos.guardarCuenta({ ...cuenta, archivada: !cuenta.archivada }),
    );
  }

  protected async eliminar(cuenta: Cuenta): Promise<void> {
    if (this.datos.cuentaEnUso(cuenta.id)) {
      const aviso = await this.alertas.create({
        header: 'No se puede eliminar',
        message: 'Esta cuenta ya tiene movimientos, reglas o metas. Puedes archivarla.',
        buttons: ['Entendido'],
      });
      await aviso.present();
      return;
    }
    const alerta = await this.alertas.create({
      header: `¿Eliminar "${cuenta.nombre}"?`,
      message: 'No se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role === 'destructive') {
      await this.ejecutar(() => this.datos.eliminarCuenta(cuenta.id));
    }
  }

  /** Cierra el formulario solo si el cambio se guardó. */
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
