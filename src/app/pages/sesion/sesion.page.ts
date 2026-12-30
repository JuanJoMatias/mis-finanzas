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
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { BotonGoogleComponent } from '../../components/boton-google.component';
import { CambiosPorSubir, SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-sesion',
  imports: [
    BotonGoogleComponent,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/cuentas" text="Cuentas" />
        </ion-buttons>
        <ion-title>Sincronización</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="agrupado">
      @if (sesion.usuario(); as usuario) {
        <ion-list [inset]="true">
          <ion-item>
            <ion-label>
              <h2>{{ usuario.nombre || 'Tu cuenta de Google' }}</h2>
              <p>{{ usuario.correo }}</p>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label>Estado</ion-label>
            <ion-note slot="end" role="status">
              {{
                sesion.errorNube() ? 'Con problemas' : sesion.porSubir() ? 'Por subir' : 'Al día'
              }}
            </ion-note>
          </ion-item>
        </ion-list>
        <p class="ayuda">
          @if (sesion.errorNube()) {
            No se pudo guardar un cambio en tu cuenta. Guarda un respaldo y vuelve a abrir la app.
          } @else if (sesion.porSubir()) {
            Tus últimos cambios están en este dispositivo y se subirán cuando haya internet.
          } @else {
            Entra con esta misma cuenta en otro dispositivo para ver tus datos ahí.
          }
        </p>
        <ion-list [inset]="true">
          <ion-item [button]="true" [detail]="false" [disabled]="saliendo()" (click)="salir()">
            <ion-label color="danger">Cerrar sesión</ion-label>
          </ion-item>
        </ion-list>
      } @else {
        <p class="ayuda">
          Estás como invitado: tus datos viven solo en este dispositivo. Si entras con Google, se
          guardan en tu cuenta y los ves en todos tus dispositivos, también sin internet.
        </p>
        <app-boton-google class="ion-padding" />
      }
    </ion-content>
  `,
  styles: `
    .ayuda {
      margin: 20px 20px 0;
      font-size: 15px;
      color: var(--ion-color-medium);
    }
  `,
})
export class SesionPage {
  protected readonly sesion = inject(SesionService);
  private readonly alertas = inject(AlertController);
  protected readonly saliendo = signal(false);

  protected async salir(): Promise<void> {
    const alerta = await this.alertas.create({
      header: '¿Cerrar sesión?',
      message: 'Tus datos se quitan de este dispositivo, pero siguen guardados en tu cuenta.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Cerrar sesión', role: 'destructive' },
      ],
    });
    await alerta.present();
    if ((await alerta.onDidDismiss()).role !== 'destructive') return;
    this.saliendo.set(true);
    try {
      await this.sesion.salir();
    } catch (error) {
      if (!(error instanceof CambiosPorSubir)) console.error(error);
      const aviso = await this.alertas.create({
        header: 'Aún no cierres sesión',
        message: 'Tienes cambios sin subir. Conéctate a internet para no perderlos.',
        buttons: ['Entendido'],
      });
      await aviso.present();
      this.saliendo.set(false);
    }
  }
}
