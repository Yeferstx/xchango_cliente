import { Component, HostListener, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HomeComponent } from '../../pages/home/home';
import { tocoAfuera } from '../fondo-login/tocar-afuera';

// muestra la pagina de inicio (home) desenfocada detras de otra pantalla
// se usa en mis trueques, mi perfil y el detalle, igual que fondo-login en entrar
@Component({
  selector: 'app-fondo-home',
  standalone: true,
  imports: [HomeComponent],
  template: `
    <div class="fondo" aria-hidden="true"><app-home [deFondo]="true"></app-home></div>
    <div class="velo"></div>
    <p class="pista">Toca afuera para volver al inicio</p>
  `,
  styleUrl: '../fondo-login/fondo-login.css',
})
export class FondoHomeComponent {
  private router = inject(Router);

  // si toca lo desenfocado, lo devuelve al inicio que se ve atras
  @HostListener('document:click', ['$event'])
  clicEnLaPagina(evento: any): void {
    if (tocoAfuera(evento.target)) {
      this.router.navigate(['/home']);
    }
  }
}
