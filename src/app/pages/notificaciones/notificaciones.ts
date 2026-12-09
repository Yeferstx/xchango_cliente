import { FondoHomeComponent } from '../../components/fondo-home/fondo-home';
import { BarraUsuarioComponent } from '../../components/barra-usuario/barra-usuario';
import { Component, OnInit, inject } from '@angular/core';
import { IconoComponent } from '../../components/icono/icono';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { TruequesService } from '../../services/trueques';
import { Notificacion } from '../../models/notificacion.model';
import { TruequeVista } from '../../models/trueque.model';

// bandeja de avisos (HU54-HU59), no es chat
@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [BarraUsuarioComponent, FondoHomeComponent, IconoComponent, CommonModule, RouterLink],
  templateUrl: './notificaciones.html',
  styleUrl: './notificaciones.css',
})
export class NotificacionesComponent implements OnInit {
  private srv = inject(TruequesService);
  private router = inject(Router);

  notificaciones = this.srv.notificaciones;
  sinLeer = this.srv.notificacionesSinLeer;

  // busca el trueque al que se refiere el aviso
  truequeDe(n: Notificacion): TruequeVista | undefined {
    if (!n.referenciaId) {
      return undefined;
    }
    return this.srv.trueques().find((t) => t.id === n.referenciaId);
  }

  // solo se puede responder si el aviso es una solicitud, el trueque sigue
  // pendiente y el usuario es el dueño de la publicacion
  puedeResponder(n: Notificacion): boolean {
    const t = this.truequeDe(n);
    if (!t) {
      return false;
    }
    return (
      n.tipo === 'solicitud' &&
      t.estado === 'pendiente' &&
      t.propietarioId === this.srv.usuarioActualId()
    );
  }

  aceptar(n: Notificacion): void {
    const t = this.truequeDe(n);
    if (t) {
      this.srv.aceptarTrueque(t.id);
      this.srv.marcarNotificacionLeida(n.id);
    }
  }

  rechazar(n: Notificacion): void {
    const t = this.truequeDe(n);
    if (t) {
      this.srv.rechazarTrueque(t.id);
      this.srv.marcarNotificacionLeida(n.id);
    }
  }

  ngOnInit(): void {
    this.srv.cargar();
  }


  marcarTodas(): void {
    this.srv.marcarTodasLeidas();
  }

  // marca como leida y navega al trueque o a la publicacion referenciada
  abrir(n: Notificacion): void {
    this.srv.marcarNotificacionLeida(n.id);

    if (n.tipo === 'documento') {
      this.router.navigate(['/perfil/verificacion'], { queryParams: { desde: 'notificaciones' } });
      return;
    }

    if (!n.referenciaId) {

      return;

    }
    if (n.referenciaId.startsWith('tr')) {
      this.router.navigate(['/mis-trueques'], { queryParams: { trueque: n.referenciaId, desde: 'notificaciones' } });
    }
    else if (n.referenciaId.startsWith('pub')) {
      this.router.navigate(['/trueque', n.referenciaId], { queryParams: { desde: 'notificaciones' } });
    }
  }

  icono(tipo: Notificacion['tipo']): string {
    if (tipo === 'aceptada') {
      return 'check_circle';
    }
    if (tipo === 'rechazada') {
      return 'cancel';
    }
    if (tipo === 'documento') {
      return 'verified_user';
    }
    return 'swap_horiz';
  }

  // con esto Angular no vuelve a dibujar todo cuando la lista se actualiza sola (evita el parpadeo)
  trackPorId(_indice: number, item: any): string {
    return item.id;
  }
}
