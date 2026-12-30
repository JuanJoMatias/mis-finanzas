import { Component, inject, signal } from '@angular/core';
import {
  AlertController,
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { DatosService } from '../../services/datos.service';
import { hoy } from '../../utils/fechas';
import { crearRespaldo, leerRespaldo, RespaldoInvalido } from '../../utils/respaldo';

@Component({
  selector: 'app-respaldo',
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/cuentas" text="Cuentas" />
        </ion-buttons>
        <ion-title>Respaldo</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="agrupado">
      <p class="ayuda">
        Tus datos viven solo en este dispositivo. Si lo pierdes o borras los datos del navegador, se
        pierden. Exporta un respaldo cada cierto tiempo y guárdalo en otro lugar.
      </p>
      <ion-list [inset]="true">
        <ion-item [button]="true" [detail]="false" (click)="exportar()">
          <ion-label color="primary">Exportar mis datos</ion-label>
        </ion-item>
        <ion-item [button]="true" [detail]="false" (click)="selector.click()">
          <ion-label color="primary">Importar un respaldo</ion-label>
        </ion-item>
      </ion-list>
      <input
        #selector
        type="file"
        accept=".json,application/json"
        hidden
        (change)="importar(selector)"
      />
      @if (mensaje(); as m) {
        <p class="ayuda" [class.error]="m.error" role="status">{{ m.texto }}</p>
      }
      <p class="ayuda">
        El archivo contiene tus cuentas y movimientos sin cifrar: no lo compartas ni lo subas a tu
        repositorio.
      </p>
    </ion-content>
  `,
  styles: `
    .ayuda {
      margin: 20px 20px 0;
      font-size: 15px;
      color: var(--ion-color-medium);
    }

    .error {
      color: var(--ion-color-danger);
    }
  `,
})
export class RespaldoPage {
  private readonly datos = inject(DatosService);
  private readonly alertas = inject(AlertController);

  protected readonly mensaje = signal<{ texto: string; error: boolean } | null>(null);

  protected exportar(): void {
    const archivo = new Blob([crearRespaldo(this.datos.todo())], { type: 'application/json' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = `mis-finanzas-${hoy()}.json`;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000);
    this.mostrar(`Se descargó ${enlace.download}.`);
  }

  protected async importar(selector: HTMLInputElement): Promise<void> {
    const archivo = selector.files?.[0];
    // Permite volver a elegir el mismo archivo.
    selector.value = '';
    if (!archivo) return;
    this.mensaje.set(null);
    try {
      const { exportado, datos } = leerRespaldo(await archivo.text());
      const alerta = await this.alertas.create({
        header: '¿Reemplazar tus datos?',
        message:
          `El respaldo del ${exportado.toLocaleDateString('es-PE')} tiene ` +
          `${this.contar(datos.cuentas.length, datos.movimientos.length)}. Reemplazará lo que hay ` +
          `aquí: ${this.contar(this.datos.cuentas().length, this.datos.movimientos().length)}. ` +
          'No se puede deshacer.',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Reemplazar', role: 'destructive' },
        ],
      });
      await alerta.present();
      const { role } = await alerta.onDidDismiss();
      if (role !== 'destructive') return;
      await this.datos.reemplazarTodo(datos);
      this.mostrar('Respaldo importado.');
    } catch (error) {
      if (!(error instanceof RespaldoInvalido)) console.error(error);
      const motivo = error instanceof RespaldoInvalido ? error.message : 'No se pudo importar.';
      this.mostrar(`${motivo} Tus datos no cambiaron.`, true);
    }
  }

  private contar(cuentas: number, movimientos: number): string {
    return (
      `${cuentas} ${cuentas === 1 ? 'cuenta' : 'cuentas'} y ` +
      `${movimientos} ${movimientos === 1 ? 'movimiento' : 'movimientos'}`
    );
  }

  private mostrar(texto: string, error = false): void {
    this.mensaje.set({ texto, error });
  }
}
