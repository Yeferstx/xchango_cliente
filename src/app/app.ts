import { Component, OnDestroy, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AvisoCookiesComponent } from './components/aviso-cookies/aviso-cookies';
import { TruequesService } from './services/trueques';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AvisoCookiesComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  protected title = signal('xchango');

  private trueques = inject(TruequesService);

  // cada 30 segundos se mira si la cuenta sigue activa (por si la suspenden)
  private revision = setInterval(() => this.trueques.revisarCuenta(), 30000);

  ngOnDestroy(): void {
    clearInterval(this.revision);
  }
}
