import { Component, HostListener, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Login } from '../../pages/login/login';
import { tocoAfuera } from './tocar-afuera';

// muestra la pagina de inicio (login) desenfocada detras de otra pantalla
// se usa en entrar, crear cuenta, acceso de administracion y terminos
// asi se ve igual que cuando se abre la ventana de iniciar sesion
@Component({
  selector: 'app-fondo-login',
  standalone: true,
  imports: [Login],
  template: `
    <div class="fondo" aria-hidden="true"><app-login></app-login></div>
    <div class="velo"></div>
    <p class="pista">Toca afuera para volver al inicio</p>
  `,
  styleUrl: './fondo-login.css',
})
export class FondoLoginComponent {
  private router = inject(Router);

  // si toca lo desenfocado, lo devuelve a la pagina que se ve atras
  @HostListener('document:click', ['$event'])
  clicEnLaPagina(evento: any): void {
    if (tocoAfuera(evento.target)) {
      this.router.navigate(['/login']);
    }
  }
}
