import { Component, inject, output, signal } from '@angular/core';
import { AlertController, IonButton, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logoGoogle } from 'ionicons/icons';
import { ResultadoEntrada, SesionService } from '../services/sesion.service';

const AVISOS: Partial<Record<ResultadoEntrada, [titulo: string, mensaje: string]>> = {
  subidos: [
    'Tus datos ya están en tu cuenta',
    'Entra con el mismo Google en otro dispositivo para verlos ahí.',
  ],
  'recuperados-y-locales': [
    'Mostrando los datos de tu cuenta',
    'Lo que registraste como invitado no se mezcló ni se borró: volverá a aparecer en este dispositivo si cierras sesión.',
  ],
};

@Component({
  selector: 'app-boton-google',
  imports: [IonButton, IonIcon, IonSpinner],
  template: `
    <ion-button expand="block" size="large" [disabled]="!listo() || entrando()" (click)="entrar()">
      @if (entrando()) {
        <ion-spinner aria-label="Entrando" />
      } @else {
        <ion-icon slot="start" name="logo-google" aria-hidden="true" />
        Entrar con Google
      }
    </ion-button>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    p {
      margin: 8px 4px;
      font-size: 14px;
      text-align: center;
    }
  `,
})
export class BotonGoogleComponent {
  readonly entro = output<void>();

  private readonly sesion = inject(SesionService);
  private readonly alertas = inject(AlertController);
  protected readonly listo = signal(false);
  protected readonly entrando = signal(false);
  protected readonly error = signal('');

  constructor() {
    addIcons({ logoGoogle });
    this.sesion.preparar().then(
      () => this.listo.set(true),
      () => this.error.set('Necesitas internet para entrar con Google.'),
    );
  }

  protected async entrar(): Promise<void> {
    this.entrando.set(true);
    this.error.set('');
    try {
      const aviso = AVISOS[await this.sesion.entrar()];
      this.entro.emit();
      if (aviso) {
        const [header, message] = aviso;
        const alerta = await this.alertas.create({ header, message, buttons: ['Entendido'] });
        await alerta.present();
      }
    } catch (error) {
      const codigo = (error as { code?: string }).code ?? '';
      if (/popup-closed|cancelled-popup|user-cancelled/.test(codigo)) return;
      console.error(error);
      this.error.set(
        /popup-blocked/.test(codigo)
          ? 'Tu navegador bloqueó la ventana de Google. Permítela e inténtalo otra vez.'
          : 'No se pudo entrar. Revisa tu internet e inténtalo otra vez.',
      );
    } finally {
      this.entrando.set(false);
    }
  }
}
