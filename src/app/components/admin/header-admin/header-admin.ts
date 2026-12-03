import { Component, inject, input, output } from '@angular/core';
import { Icon } from '../icon/icon';
import { AdminsAdminService } from '../../../services/admin/admins-admin.service';

@Component({
  selector: 'app-header-admin',
  standalone: true,
  imports: [Icon],
  templateUrl: './header-admin.html',
  styleUrl: './header-admin.css',
})
export class HeaderAdmin {

  private admins = inject(AdminsAdminService);

  titulo = input<string>('');
  subtitulo = input<string>('');

  abrirMenu = output<void>();
  salir = output<void>();

  // solo el primer nombre, para saludar
  get nombre(): string {
    const completo = this.admins.nombreActual();
    if (!completo) {
      return '';
    }
    return completo.split(' ')[0];
  }

  // fecha de hoy en español, ej: martes 1 de diciembre
  get hoy(): string {
    const fecha = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    // la primera letra en mayuscula: Martes, 1 de diciembre
    return fecha.charAt(0).toUpperCase() + fecha.slice(1);
  }
}
