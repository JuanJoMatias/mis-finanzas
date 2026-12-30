import { Component, input } from '@angular/core';

/** Logo de Cuádrate: una C cuadrada que es billetera, con su billete. Igual a public/icons/logo.svg. */
@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="14.5 16 68 68" aria-hidden="true">
      <path
        d="M68.5 27h-32a13 13 0 0 0-13 13v20a13 13 0 0 0 13 13h32"
        fill="none"
        stroke="currentColor"
        stroke-width="14"
        stroke-linecap="round"
      />
      <path
        [attr.fill]="unColor() ? 'currentColor' : 'var(--marca-acento)'"
        fill-rule="evenodd"
        d="M47 40h29a4.5 4.5 0 0 1 4.5 4.500v11a4.5 4.5 0 0 1-4.5 4.500h-29a4.5 4.5 0 0 1-4.5-4.500v-11a4.5 4.5 0 0 1 4.5-4.500zM61.5 44.800a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.400zM49 48a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM74 48a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"
      />
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      width: 1em;
      height: 1em;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class LogoComponent {
  /** Para usarlo como marca de agua. */
  readonly unColor = input(false);
}
