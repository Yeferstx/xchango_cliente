import { Component, OnDestroy, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AvisoCookiesComponent } from './components/aviso-cookies/aviso-cookies';
import { TruequesService } from './services/trueques';
import { AvisoNotificacionComponent } from './components/aviso-notificacion/aviso-notificacion';
import { CalificarTruequeComponent } from './components/calificar-trueque/calificar-trueque';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AvisoCookiesComponent, AvisoNotificacionComponent, CalificarTruequeComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  protected title = signal('xchango');

  private trueques = inject(TruequesService);

  // cada 30 segundos se mira si la cuenta sigue activa (por si la suspenden)
  private revision = setInterval(() => this.trueques.revisarCuenta(), 30000);

  // cada 20 segundos se actualizan las paginas solas
  private actualizacion = setInterval(() => this.trueques.actualizarSolo(), 20000);

  // cada 15 segundos se miran las notificaciones, asi llegan sin recargar
  private revisionNotificaciones = setInterval(() => this.trueques.revisarNotificaciones(), 15000);

  ngOnDestroy(): void {
    clearInterval(this.revision);
    clearInterval(this.revisionNotificaciones);
    clearInterval(this.actualizacion);
  }
}
