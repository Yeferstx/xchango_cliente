import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TruequesService } from '../../services/trueques';

// aviso que sale arriba a la derecha cuando llega una notificacion nueva
// se va solo a los 8 segundos o al darle a la x
@Component({
  selector: 'app-aviso-notificacion',
  standalone: true,
  templateUrl: './aviso-notificacion.html',
  styleUrl: './aviso-notificacion.css',
})
export class AvisoNotificacionComponent {
  servicio = inject(TruequesService);
  private router = inject(Router);
  private temporizador: any = null;

  constructor() {
    // cada vez que llega una nueva se reinicia el tiempo
    effect(() => {
      const nueva = this.servicio.notificacionNueva();
      if (this.temporizador !== null) {
        clearTimeout(this.temporizador);
        this.temporizador = null;
      }
      if (nueva !== null) {
        this.temporizador = setTimeout(() => this.cerrar(), 8000);
      }
    });
  }

  cerrar(): void {
    this.servicio.notificacionNueva.set(null);
  }

  verNotificaciones(): void {
    this.cerrar();
    this.router.navigate(['/notificaciones']);
  }
}
