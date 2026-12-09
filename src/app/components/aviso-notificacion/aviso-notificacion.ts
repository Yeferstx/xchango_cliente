import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TruequesService } from '../../services/trueques';
import { Notificacion } from '../../models/notificacion.model';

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

  // segun lo que diga la notificacion cambia el color y el icono
  tipoAviso(n: Notificacion): string {
    const titulo = n.titulo.toLowerCase();
    if (titulo.includes('suspend') || titulo.includes('advertencia')) {
      return 'alerta';
    }
    if (titulo.includes('finaliz') || titulo.includes('ya hiciste') || titulo.includes('ya se hizo')) {
      return 'estrella';
    }
    if (n.tipo === 'aceptada') {
      return 'ok';
    }
    if (n.tipo === 'rechazada') {
      return 'mal';
    }
    if (n.tipo === 'documento') {
      return 'cuenta';
    }
    return 'propuesta';
  }

  etiquetaAviso(n: Notificacion): string {
    const etiquetas: any = {
      alerta: 'Aviso de tu cuenta',
      estrella: 'Trueque por terminar',
      ok: 'Buenas noticias',
      mal: 'Novedad en tus trueques',
      cuenta: 'Verificación',
      propuesta: 'Nueva notificación',
    };
    return etiquetas[this.tipoAviso(n)];
  }

  cerrar(): void {
    this.servicio.notificacionNueva.set(null);
  }

  verNotificaciones(): void {
    this.cerrar();
    this.router.navigate(['/notificaciones']);
  }
}
