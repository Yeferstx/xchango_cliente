import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LogoXchangoComponent } from '../logo-xchango/logo-xchango';
import { TruequesService } from '../../services/trueques';

// barra de arriba de todas las paginas del usuario
// (perfil, mis trueques, mis publicaciones, notificaciones, informacion, cuenta, ubicacion)
// asi todas quedan conectadas y se ven igual
@Component({
  selector: 'app-barra-usuario',
  standalone: true,
  imports: [LogoXchangoComponent, RouterLink, RouterLinkActive],
  templateUrl: './barra-usuario.html',
  styleUrl: './barra-usuario.css',
})
export class BarraUsuarioComponent {
  private servicio = inject(TruequesService);
  private router = inject(Router);

  get avatarUrl(): string {
    const usuario = this.servicio.usuarioActual();
    if (usuario && usuario.avatar) {
      return usuario.avatar;
    }
    return '/Logo-xchango/avatar-defecto.png';
  }

  // true mientras se ve el aviso de una notificacion nueva
  get hayNueva(): boolean {
    return this.servicio.notificacionNueva() !== null;
  }

  get notificaciones(): number {
    return this.servicio.notificacionesSinLeer();
  }

  // true mientras se muestra la ventana de "¿quieres cerrar sesion?"
  preguntarSalida = false;

  cerrarSesion(): void {
    this.preguntarSalida = false;
    this.servicio.cerrarSesion();
    // salio=1 hace que en el login salga el aviso de "cerraste sesion"
    this.router.navigate(['/login'], { queryParams: { salio: 1 } });
  }
}
