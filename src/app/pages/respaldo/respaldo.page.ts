import { Component, computed, inject, signal } from '@angular/core';
import {
  AlertController,
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { DatosService } from '../../services/datos.service';
import { SesionService } from '../../services/sesion.service';
import { crearExcel, crearPdf, descargar } from '../../utils/exportar';
import { hoy, nombreMes } from '../../utils/fechas';
import { crearReporte, mesesConMovimientos } from '../../utils/reporte';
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
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/cuentas" text="Cuentas" />
        </ion-buttons>
        <ion-title>Respaldo y exportar</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="agrupado">
      <p class="ayuda">
        @if (sesion.usuario()) {
          Tus datos están en tu cuenta de Google. Un respaldo te sirve si borras algo por error: al
          importarlo, reemplaza los datos en todos tus dispositivos.
        } @else {
          Tus datos viven solo en este dispositivo. Si lo pierdes o borras los datos del navegador,
          se pierden. Guarda un respaldo cada cierto tiempo en otro lugar.
        }
      </p>
      <ion-list [inset]="true">
        <ion-item [button]="true" [detail]="false" (click)="exportar()">
          <ion-label color="primary">Guardar un respaldo</ion-label>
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

      <p class="ayuda">Para leer, imprimir o compartir. Estos archivos no sirven para restaurar.</p>
      <ion-list [inset]="true">
        <ion-item>
          <ion-select
            label="Periodo"
            interface="action-sheet"
            cancelText="Cancelar"
            [value]="mes()"
            (ionChange)="mes.set($event.detail.value)"
          >
            <ion-select-option value="">Todo el historial</ion-select-option>
            @for (opcion of meses(); track opcion.valor) {
              <ion-select-option [value]="opcion.valor">{{ opcion.nombre }}</ion-select-option>
            }
          </ion-select>
        </ion-item>
        <ion-item [button]="true" [detail]="false" [disabled]="creando()" (click)="reporte('xlsx')">
          <ion-label color="primary">Descargar Excel</ion-label>
        </ion-item>
        <ion-item [button]="true" [detail]="false" [disabled]="creando()" (click)="reporte('pdf')">
          <ion-label color="primary">Descargar PDF</ion-label>
        </ion-item>
      </ion-list>
      <p class="ayuda">
        Los archivos muestran tus cuentas y movimientos a quien los abra: compártelos con cuidado.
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
  protected readonly sesion = inject(SesionService);
  private readonly alertas = inject(AlertController);

  protected readonly mensaje = signal<{ texto: string; error: boolean } | null>(null);
  protected readonly creando = signal(false);
  protected readonly mes = signal('');
  protected readonly meses = computed(() =>
    mesesConMovimientos(this.datos.movimientos()).map((valor) => ({
      valor,
      nombre: nombreMes(valor),
    })),
  );

  protected exportar(): void {
    const archivo = new Blob([crearRespaldo(this.datos.todo())], { type: 'application/json' });
    this.entregar(archivo, `cuadrate-respaldo-${hoy()}.json`);
  }

  protected async reporte(formato: 'xlsx' | 'pdf'): Promise<void> {
    this.creando.set(true);
    try {
      const reporte = crearReporte(this.datos.todo(), this.mes());
      const archivo = await (formato === 'pdf' ? crearPdf(reporte) : crearExcel(reporte));
      this.entregar(archivo, `cuadrate-${this.mes() || 'todo'}.${formato}`);
    } catch (error) {
      console.error(error);
      this.mostrar('No se pudo crear el archivo. Inténtalo otra vez.', true);
    } finally {
      this.creando.set(false);
    }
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

  private entregar(archivo: Blob, nombre: string): void {
    descargar(archivo, nombre);
    this.mostrar(`Se descargó ${nombre}.`);
  }

  private mostrar(texto: string, error = false): void {
    this.mensaje.set({ texto, error });
  }
}
