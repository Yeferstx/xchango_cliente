import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Alerta } from '../../../models/admin/alerta';
import { DatePipe } from '@angular/common';
import { BadgeEstado } from '../../../components/admin/badge-estado/badge-estado';
import { Icon } from '../../../components/admin/icon/icon';
import { MetricasAdminService } from '../../../services/admin/metricas-admin.service';
import { UsuariosAdminService } from '../../../services/admin/usuarios-admin.service';
import { PublicacionesAdminService } from '../../../services/admin/publicaciones-admin.service';
import { AlertasAdminService } from '../../../services/admin/alertas-admin.service';
import { HistorialAdminService } from '../../../services/admin/historial-admin.service';

@Component({
  selector: 'app-administracion',
  standalone: true,
  imports: [DatePipe, BadgeEstado, Icon],
  templateUrl: './administracion.html',
  styleUrl: './administracion.css',
})
export class Administracion implements OnInit {
  private metricasSrv = inject(MetricasAdminService);
  private usuariosSrv = inject(UsuariosAdminService);
  private publicacionesSrv = inject(PublicacionesAdminService);
  private alertasSrv = inject(AlertasAdminService);
  private historialSrv = inject(HistorialAdminService);

  resumen = this.metricasSrv.resumen;
  alertas = this.alertasSrv.alertas;

  publicacionesRecientes = computed(() => this.publicacionesSrv.reportadas().slice(0, 5));
  acciones = computed(() => this.historialSrv.recientes(6));

  // semaforo del estado general de la plataforma
  estadoPlataforma = computed(() => {
    const pendientes = this.publicacionesSrv.pendientes();
    const alertasAltas = this.alertasSrv.porPrioridad('alta').filter(a => !a.leida).length;

    if (alertasAltas >= 2 || pendientes >= 10) {
      return { nivel: 'danger', texto: 'Requiere atención', detalle: 'Hay incidencias que necesitan revisión inmediata.' };
    }
    if (alertasAltas > 0 || pendientes > 0) {
      return { nivel: 'warn', texto: 'Con pendientes', detalle: 'La plataforma opera con normalidad, pero hay tareas abiertas.' };
    }
    return { nivel: 'ok', texto: 'Operativo', detalle: 'Todos los servicios funcionan correctamente.' };
  });

  ngOnInit(): void {
    this.metricasSrv.cargar();
    this.usuariosSrv.cargar();
    this.publicacionesSrv.cargar();
    this.alertasSrv.cargar();
    this.historialSrv.cargar();
  }

  marcarLeida(id: string): void {
    this.alertasSrv.marcarLeida(id);
  }

  // mensaje despues de cancelar un trueque desde una alerta
  avisoAlerta = signal('');

  // las alertas de problema traen el id del trueque al inicio: "[tr12] ..."
  esProblemaTrueque(a: Alerta): boolean {
    return a.titulo === 'Problema con un trueque';
  }

  truequeDeAlerta(a: Alerta): string {
    const resultado = a.mensaje.match(/^\[([^\]]+)\]/);
    if (resultado) {
      return resultado[1];
    }
    return '';
  }

  // el mensaje sin el [id] del inicio, para que se lea mejor
  textoAlerta(a: Alerta): string {
    return a.mensaje.replace(/^\[[^\]]+\]\s*/, '');
  }

  async cancelarTrueque(a: Alerta): Promise<void> {
    const id = this.truequeDeAlerta(a);
    if (!id) {
      return;
    }
    if (!confirm('¿Cancelar este trueque? A las dos personas les llega un aviso y la publicación vuelve a estar activa.')) {
      return;
    }
    const mensaje = await this.alertasSrv.cancelarTruequeDeAlerta(a, id);
    this.avisoAlerta.set(mensaje);
  }
}
