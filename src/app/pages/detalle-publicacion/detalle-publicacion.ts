import { Component } from '@angular/core';
import { FondoHomeComponent } from '../../components/fondo-home/fondo-home';
import { ModalDetalleTruequeComponent } from '../../layout/modal-detalle-trueque/modal-detalle-trueque';

// pagina de /trueque/:id
// pone el inicio desenfocado atras y encima el detalle de la publicacion
// (el detalle lee el id de la url solo)
@Component({
  selector: 'app-detalle-publicacion',
  standalone: true,
  imports: [FondoHomeComponent, ModalDetalleTruequeComponent],
  template: `
    <app-fondo-home></app-fondo-home>
    <div class="encima">
      <app-modal-detalle-trueque></app-modal-detalle-trueque>
    </div>
  `,
  styles: [`
    .encima {
      position: relative;
      z-index: 1;
    }
  `],
})
export class DetallePublicacionComponent {}
