import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TruequesService } from '../../services/trueques';
import { TruequeVista } from '../../models/trueque.model';

// ventana grande que sale cuando un trueque se finaliza y la persona no ha calificado
// el fondo queda desenfocado para que se fije en las estrellas
@Component({
  selector: 'app-calificar-trueque',
  standalone: true,
  templateUrl: './calificar-trueque.html',
  styleUrl: './calificar-trueque.css',
})
export class CalificarTruequeComponent {
  private servicio = inject(TruequesService);
  private router = inject(Router);

  // los que la persona dejo para "mas tarde" (solo mientras tenga la pagina abierta)
  private despues = signal<string[]>(this.leerDespues());

  nota = signal(0);
  notaEncima = signal(0);
  enviando = signal(false);
  gracias = signal(false);

  textos = ['', 'Muy mal', 'Mal', 'Regular', 'Bien', '¡Excelente!'];
  estrellas = [1, 2, 3, 4, 5];

  // el primer trueque finalizado que todavia no ha calificado
  pendiente = computed(() => {
    const yo = this.servicio.usuarioActualId();
    if (!yo) {
      return null;
    }
    for (const t of this.servicio.trueques()) {
      const esMio = t.solicitanteId === yo || t.propietarioId === yo;
      if (esMio && t.estado === 'completado' && this.servicio.miCalificacion(t) === 0 && !this.despues().includes(t.id)) {
        return t;
      }
    }
    return null;
  });

  // en el panel, el login o el registro no sale
  get puedeSalir(): boolean {
    const url = this.router.url;
    if (url.startsWith('/admin') || url.startsWith('/acceso') || url.startsWith('/login') || url.startsWith('/formulario') || url.startsWith('/legal-info') || url === '/') {
      return false;
    }
    return true;
  }

  soyDueno(t: TruequeVista): boolean {
    return t.propietarioId === this.servicio.usuarioActualId();
  }

  nombreOtro(t: TruequeVista): string {
    if (this.soyDueno(t)) {
      return t.solicitanteNombre;
    }
    return t.propietarioNombre;
  }

  avatarOtro(t: TruequeVista): string {
    let avatar = t.propietarioAvatar;
    if (this.soyDueno(t)) {
      avatar = t.solicitanteAvatar;
    }
    if (avatar) {
      return avatar;
    }
    return '/Logo-xchango/avatar-defecto.png';
  }

  // la estrella se pinta si esta antes del mouse o de la nota elegida
  pintada(estrella: number): boolean {
    let referencia = this.nota();
    if (this.notaEncima() > 0) {
      referencia = this.notaEncima();
    }
    return estrella <= referencia;
  }

  textoNota(): string {
    if (this.notaEncima() > 0) {
      return this.textos[this.notaEncima()];
    }
    if (this.nota() > 0) {
      return this.textos[this.nota()];
    }
    return 'Toca las estrellas para calificar';
  }

  async calificar(t: TruequeVista): Promise<void> {
    if (this.nota() === 0 || this.enviando()) {
      return;
    }
    this.enviando.set(true);
    await this.servicio.calificarTrueque(t.id, this.nota());
    this.enviando.set(false);
    this.gracias.set(true);

    // se muestra el gracias un momento y se cierra sola
    setTimeout(() => {
      this.gracias.set(false);
      this.nota.set(0);
      this.notaEncima.set(0);
      // por si el MID no alcanzo a responder, no se vuelve a mostrar el mismo
      this.dejarParaDespues(t.id);
    }, 1800);
  }

  masTarde(t: TruequeVista): void {
    this.nota.set(0);
    this.notaEncima.set(0);
    this.dejarParaDespues(t.id);
  }

  // si tuvo un problema lo mandamos a Mis trueques, donde lo puede contar
  tuveProblema(t: TruequeVista): void {
    this.masTarde(t);
    this.router.navigate(['/mis-trueques']);
  }

  private dejarParaDespues(id: string): void {
    const lista = [...this.despues(), id];
    this.despues.set(lista);
    sessionStorage.setItem('calificar_despues', JSON.stringify(lista));
  }

  private leerDespues(): string[] {
    try {
      return JSON.parse(sessionStorage.getItem('calificar_despues') || '[]');
    } catch {
      return [];
    }
  }
}
