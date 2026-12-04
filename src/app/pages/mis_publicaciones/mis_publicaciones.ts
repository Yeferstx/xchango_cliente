import { BarraUsuarioComponent } from '../../components/barra-usuario/barra-usuario';
import { FondoHomeComponent } from '../../components/fondo-home/fondo-home';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { IconoComponent } from '../../components/icono/icono';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TruequesService } from '../../services/trueques';
import { nombreCompleto } from '../../models/usuario.model';
import { PublicacionVista } from '../../models/publicacion.model';

@Component({
    selector: 'app-mis-publicaciones',
    standalone: true,
    imports: [BarraUsuarioComponent, FondoHomeComponent, IconoComponent, CommonModule, RouterLink],
    templateUrl: './mis_publicaciones.html',
    styleUrl: './mis_publicaciones.css'
})
export class MisPublicacionesComponent implements OnInit {

    filtro = signal('todas');

    filtros = [
        { id: 'todas', etiqueta: 'Todas' },
        { id: 'activa', etiqueta: 'Activas' },
        { id: 'pausada', etiqueta: 'Pausadas' },
        { id: 'finalizada', etiqueta: 'Finalizadas' }
    ] as const;

    private srv = inject(TruequesService);

    // true mientras llegan los datos del servidor (se muestran las tarjetas fantasma)
    get cargandoDatos(): boolean {
      return !this.srv.listo();
    }


    // mismos datos que en /perfil, para la tarjeta de la izquierda
    get nombreUsuario(): string {
        const usuario = this.srv.usuarioActual();
        if (usuario) {
            return nombreCompleto(usuario);
        }
        return 'Invitado';
    }

    get avatarUrl(): string {
        const usuario = this.srv.usuarioActual();
        if (usuario && usuario.avatar) {
            return usuario.avatar;
        }
        return '/Logo-xchango/avatar-defecto.png';
    }

    get calificacion(): number {
        const usuario = this.srv.usuarioActual();
        if (usuario && usuario.calificacion) {
            return usuario.calificacion;
        }
        return 0;
    }

    calificacionMaxima = 5;
    totalCalificacionesRequeridas = 5;

    get totalCalificaciones(): number {
        const usuario = this.srv.usuarioActual();
        if (usuario && usuario.totalCalificaciones) {
            return usuario.totalCalificaciones;
        }
        return 0;
    }

    get muestraCalificacion(): boolean {
        return this.totalCalificaciones >= this.totalCalificacionesRequeridas;
    }

    estrellas(): boolean[] {
        return Array.from(
            { length: this.calificacionMaxima },
            (_, i) => i < Math.round(this.calificacion),
        );
    }

    get notificaciones(): number {
        return this.srv.notificacionesSinLeer();
    }

    // mensaje que se muestra al tocar un boton que todavia no guarda
    aviso = '';

    // publicaciones reales del usuario en sesion
    publicaciones = this.srv.misPublicaciones;

    publicacionesFiltradas = computed(() => {
        const f = this.filtro();
        if (f === 'todas') {
          return this.publicaciones();
        }
        return this.publicaciones().filter(p => p.estado === f);
    });

    totalActivas = computed(() => this.publicaciones().filter(p => p.estado === 'activa').length);
    totalPropuestas = computed(() => this.publicaciones().reduce((suma, p) => suma + p.propuestas, 0));
    totalVistas = computed(() => this.publicaciones().reduce((suma, p) => suma + p.vistas, 0));

    ngOnInit(): void {
        this.srv.cargar();
    }


    cambiarFiltro(id: string): void {
        this.filtro.set(id);
    }

    contarPor(estado: string): number {
        if (estado === 'todas') {
            return this.publicaciones().length;
        }
        return this.publicaciones().filter(p => p.estado === estado).length;
    }

    etiquetaEstado(estado: string): string {
        if (estado === 'activa') {
            return 'Activa';
        }
        if (estado === 'pausada') {
            return 'Pausada';
        }
        if (estado === 'finalizada') {
            return 'Finalizada';
        }
        return estado;
    }

    // ventana para confirmar pausar, activar o eliminar
    // accion puede ser 'pausar', 'activar' o 'eliminar'
    ventanaAbierta = false;
    accionVentana = '';
    idVentana = '';
    tituloVentana = '';
    guardando = false;

    abrirVentana(p: PublicacionVista, accion: string): void {
        this.accionVentana = accion;
        this.idVentana = p.id;
        this.tituloVentana = p.titulo;
        this.ventanaAbierta = true;
    }

    cerrarVentana(): void {
        if (this.guardando) {
            return;
        }
        this.ventanaAbierta = false;
    }

    async confirmarVentana(): Promise<void> {
        this.guardando = true;

        if (this.accionVentana === 'eliminar') {
            const eliminada = await this.srv.eliminarPublicacion(this.idVentana);
            if (eliminada) {
                this.mostrarAviso('Publicación eliminada.');
            } else {
                this.mostrarAviso('No se pudo eliminar, intenta de nuevo.');
            }
        } else {
            await this.srv.alternarEstadoPublicacion(this.idVentana);
            if (this.accionVentana === 'pausar') {
                this.mostrarAviso('Publicación pausada. Ya no la ven los demás.');
            } else {
                this.mostrarAviso('Publicación activada. Ya la pueden ver los demás.');
            }
        }

        this.guardando = false;
        this.ventanaAbierta = false;
    }

    // mensaje pequeño abajo que se quita solo a los 3 segundos
    mostrarAviso(texto: string): void {
        this.aviso = texto;
        setTimeout(() => {
            this.aviso = '';
        }, 3000);
    }

    // total de solicitudes de trueque recibidas por mis publicaciones
    propuestasRecibidas = computed(() =>
        this.publicaciones().reduce((s, p) => s + p.propuestas, 0)
    );

  // con esto Angular no vuelve a dibujar todo cuando la lista se actualiza sola (evita el parpadeo)
  trackPorId(_indice: number, item: any): string {
    return item.id;
  }
}
