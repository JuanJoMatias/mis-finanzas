import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-en-construccion',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        <ion-title>{{ titulo }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content [fullscreen]="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">{{ titulo }}</ion-title>
        </ion-toolbar>
      </ion-header>
      <p class="ion-padding">Pantalla en construcción.</p>
    </ion-content>
  `,
})
export class EnConstruccionPage {
  protected readonly titulo: string = inject(ActivatedRoute).snapshot.data['titulo'];
}
