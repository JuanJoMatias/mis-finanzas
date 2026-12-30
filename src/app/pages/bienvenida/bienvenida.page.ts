import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent } from '@ionic/angular';
import { BotonGoogleComponent } from '../../components/boton-google.component';
import { LogoComponent } from '../../components/logo.component';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-bienvenida',
  imports: [BotonGoogleComponent, LogoComponent, IonButton, IonContent],
  template: `
    <ion-content>
      <main>
        <app-logo />
        <h1>cuádrate</h1>
        <p>Tu plata, en su sitio.</p>
        <app-boton-google (entro)="abrir()" />
        <ion-button expand="block" fill="clear" (click)="seguirComoInvitado()">
          Probar como invitado
        </ion-button>
        <small>
          Con Google, tus datos se guardan en tu cuenta y los ves en todos tus dispositivos. Como
          invitado, se quedan solo en este.
        </small>
      </main>
    </ion-content>
  `,
  styles: `
    ion-content {
      --background: linear-gradient(165deg, #12297a, #000a2e 75%);
      --ion-color-primary: #33cca6;
      --ion-color-primary-contrast: #000a2e;
      --ion-color-primary-shade: #2db492;
      --ion-color-primary-tint: #47d1af;
      color: #fff;
    }

    main {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      max-width: 440px;
      min-height: 100%;
      margin: 0 auto;
      padding: 32px 24px calc(24px + var(--ion-safe-area-bottom, 0px));
      text-align: center;
    }

    app-logo {
      margin: auto auto 0;
      font-size: min(52vw, 220px);
    }

    h1 {
      margin: 24px 0 6px;
      font-size: 42px;
      font-weight: 700;
      letter-spacing: -0.03em;
    }

    p {
      margin: 0 0 auto;
      padding-bottom: 32px;
      font-size: 18px;
    }

    ion-button[fill='clear'] {
      --color: #fff;
      margin: 8px 0 12px;
    }

    small {
      font-size: 13px;
      line-height: 1.45;
      color: #c3cce6;
    }
  `,
})
export class BienvenidaPage {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected seguirComoInvitado(): void {
    this.sesion.seguirComoInvitado();
    this.abrir();
  }

  protected abrir(): void {
    void this.router.navigateByUrl('/inicio', { replaceUrl: true });
  }
}
