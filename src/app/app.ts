import { Component, inject } from '@angular/core';
import { IonApp, IonContent, IonRouterOutlet } from '@ionic/angular';
import { DatosService } from './services/datos.service';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonContent, IonRouterOutlet],
  template: `
    <ion-app>
      @if (datos.errorCarga()) {
        <ion-content class="ion-padding">
          <h1>No se pudieron leer tus datos</h1>
          <p>No se ha borrado nada. Cierra la app y vuelve a abrirla con internet.</p>
        </ion-content>
      } @else {
        <ion-router-outlet />
      }
    </ion-app>
  `,
})
export class App {
  protected readonly datos = inject(DatosService);
}
