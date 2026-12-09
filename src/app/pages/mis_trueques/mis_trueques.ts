import { BarraUsuarioComponent } from '../../components/barra-usuario/barra-usuario';
import { FondoHomeComponent } from '../../components/fondo-home/fondo-home';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { TruequesService } from '../../services/trueques';
import { TruequeVista, ETIQUETA_ESTADO_TRUEQUE } from '../../models/trueque.model';

type Pestana = 'recibidos' | 'enviados';

// HU45-HU53: bandeja de solicitudes de trueque
// aceptar, rechazar, confirmar, calificar y contactar por WhatsApp
@Component({
  selector: 'app-mis-trueques',
  standalone: true,
  imports: [BarraUsuarioComponent, FondoHomeComponent, CommonModule, RouterLink, FormsModule],
  templateUrl: './mis_trueques.html',
  styleUrl: './mis_trueques.css',
})
export class MisTruequesComponent implements OnInit {
  private srv = inject(TruequesService);

  // true mientras llegan los datos del servidor (se muestran las tarjetas fantasma)
  get cargandoDatos(): boolean {
    return !this.srv.listo();
  }


  private route = inject(ActivatedRoute);
  private parametros = this.route.snapshot.queryParamMap;
  desdeNotificaciones = this.parametros.get('desde') === 'notificaciones';
  destacado = signal<string | null>(null);

  pestana = signal('recibidos');
  etiquetas = ETIQUETA_ESTADO_TRUEQUE;
  notas = [1, 2, 3, 4, 5];
  aviso = signal('');

  recibidos = this.srv.truequesRecibidos;
  enviados = this.srv.truequesEnviados;

  // los mas nuevos van arriba
  listado = computed(() => {
    let lista = this.enviados();
    if (this.pestana() === 'recibidos') {
      lista = this.recibidos();
    }
    return [...lista].sort((a, b) => {
      const porFecha = b.fechaSolicitud.localeCompare(a.fechaSolicitud);
      if (porFecha !== 0) {
        return porFecha;
      }
      // mismo dia: el de numero mas alto (tr15 > tr9) es el mas nuevo
      return this.numeroDe(b.id) - this.numeroDe(a.id);
    });
  });

  private numeroDe(id: string): number {
    return Number(id.replace(/\D/g, '')) || 0;
  }

  // las propuestas sin respuesta se vencen a los 3 dias
  diasParaVencer(t: TruequeVista): number {
    const inicio = new Date(t.fechaSolicitud.substring(0, 10) + 'T00:00:00');
    const pasados = Math.floor((Date.now() - inicio.getTime()) / 86400000);
    return Math.max(0, 3 - pasados);
  }

  textoVence(t: TruequeVista): string {
    const dias = this.diasParaVencer(t);
    if (dias <= 0) {
      return 'Vence hoy';
    }
    if (dias === 1) {
      return 'Vence en 1 día';
    }
    return 'Vence en ' + dias + ' días';
  }

  pendientes = this.srv.solicitudesPendientes;

  async ngOnInit(): Promise<void> {
    await this.srv.esperarDatos();
    const id = this.parametros.get('trueque');
    if (!id) {
      return;
    }
    // se busca si el trueque de la notificacion es enviado o recibido
    let pestana = '';
    for (const t of this.enviados()) {
      if (t.id === id) {
        pestana = 'enviados';
      }
    }
    for (const t of this.recibidos()) {
      if (t.id === id) {
        pestana = 'recibidos';
      }
    }

    if (!pestana) {
      this.aviso.set('El trueque de esta notificación ya no está disponible.');
      return;
    }

    this.pestana.set(pestana);
    this.destacado.set(id);
  }


  cambiarPestana(p: Pestana): void {
    this.pestana.set(p);
  }

  async aceptar(t: TruequeVista): Promise<void> {
    const problema = await this.srv.aceptarTrueque(t.id);
    if (problema) {
      this.aviso.set(problema);
    }
  }

  // si el trueque aceptado no se va a dar, se cancela y la publicacion queda libre
  async cancelar(t: TruequeVista): Promise<void> {
    const problema = await this.srv.cancelarTrueque(t.id);
    if (problema) {
      this.aviso.set(problema);
    } else {
      this.aviso.set('Trueque cancelado.');
    }
  }

  rechazar(t: TruequeVista): void {
    this.srv.rechazarTrueque(t.id);
  }

  // trueques en los que ya le avise al dueño (se guarda en el navegador)
  avisados = signal<string[]>(JSON.parse(localStorage.getItem('trueques_avisados') || '[]'));

  // no finaliza el trueque, solo le avisa al dueño para que lo finalice
  async avisarFinalizado(t: TruequeVista): Promise<void> {
    const mensaje = await this.srv.avisarFinalizado(t.id);
    this.aviso.set(mensaje);
    if (!this.avisados().includes(t.id)) {
      const lista = [...this.avisados(), t.id];
      this.avisados.set(lista);
      localStorage.setItem('trueques_avisados', JSON.stringify(lista));
    }
  }

  // texto corto de lo que sigue en el trueque, segun el estado y quien soy
  textoSiguiente(t: TruequeVista): string {
    const dueno = this.soyDueno(t);
    if (t.estado === 'pendiente') {
      if (dueno) {
        return 'Te hicieron una propuesta. Acéptala o recházala.';
      }
      if (t.publicacionEnTrueque) {
        return 'El dueño aceptó otra propuesta y ese trueque está en curso. Si no se hace, tu propuesta sigue en pie.';
      }
      return 'Esperando que el dueño responda tu propuesta.';
    }
    if (t.estado === 'aceptado') {
      if (dueno) {
        return 'Cuadren por WhatsApp. Cuando hagan el intercambio, finalízalo.';
      }
      if (this.avisados().includes(t.id)) {
        return 'Le avisaste al dueño. Falta que lo finalice.';
      }
      return 'Cuadren por WhatsApp. El dueño lo finaliza cuando hagan el intercambio.';
    }
    if (t.estado === 'completado') {
      if (this.miCalificacion(t) === 0) {
        return 'Trueque finalizado. Falta tu calificación.';
      }
      return 'Trueque finalizado y calificado.';
    }
    if (t.estado === 'rechazado') {
      return 'La propuesta no fue aceptada.';
    }
    return 'Este trueque se canceló.';
  }

  // el punto tiene el mismo color de la etiqueta del estado:
  // amarillo pendiente, verde aceptado o terminado, rojo rechazado, gris cancelado
  colorSiguiente(t: TruequeVista): string {
    if (t.estado === 'rechazado') {
      return 'rojo';
    }
    if (t.estado === 'cancelado' || t.publicacionEnTrueque) {
      return 'gris';
    }
    if (t.estado === 'pendiente') {
      return 'ambar';
    }
    if (t.estado === 'completado' && this.miCalificacion(t) === 0) {
      return 'ambar';
    }
    return 'verde';
  }

  // el punto late solo cuando te toca hacer algo a ti
  meToca(t: TruequeVista): boolean {
    if (t.estado === 'pendiente' || t.estado === 'aceptado') {
      return this.soyDueno(t);
    }
    return t.estado === 'completado' && this.miCalificacion(t) === 0;
  }

  confirmar(t: TruequeVista): void {
    this.srv.confirmarTrueque(t.id);
  }

  calificar(t: TruequeVista, nota: number): void {
    this.srv.calificarTrueque(t.id, nota);
  }

  miCalificacion(t: TruequeVista): number {
    return this.srv.miCalificacion(t);
  }

  // el dueño de la publicacion es el que finaliza el trueque
  soyDueno(t: TruequeVista): boolean {
    return t.propietarioId === this.srv.usuarioActualId();
  }

  // si pasaron 7 dias y el dueño no finaliza, el otro puede avisar un problema
  pasaronSieteDias(t: TruequeVista): boolean {
    const inicio = new Date(t.fechaSolicitud).getTime();
    const sieteDias = 7 * 24 * 60 * 60 * 1000;
    return Date.now() - inicio >= sieteDias;
  }

  // el que propuso puede decir si salio bien o mal
  puedeResponder(t: TruequeVista): boolean {
    if (this.soyDueno(t) || t.confirmadoSolicitante) {
      return false;
    }
    if (t.estado === 'completado') {
      return true;
    }
    return t.estado === 'aceptado' && this.pasaronSieteDias(t);
  }

  // ventanita para contar el problema
  problemaAbierto = signal<string | null>(null);
  detalleProblema = '';
  errorProblema = signal('');

  abrirProblema(t: TruequeVista): void {
    this.problemaAbierto.set(t.id);
    this.detalleProblema = '';
    this.errorProblema.set('');
  }

  cerrarProblema(): void {
    this.problemaAbierto.set(null);
  }

  async enviarProblema(t: TruequeVista): Promise<void> {
    if (this.detalleProblema.trim().length < 10) {
      this.errorProblema.set('Cuéntale al moderador un poco más de lo que pasó.');
      return;
    }
    const problema = await this.srv.reportarProblemaTrueque(t.id, this.detalleProblema);
    if (problema) {
      this.errorProblema.set(problema);
      return;
    }
    this.problemaAbierto.set(null);
    this.aviso.set('Le avisamos a un moderador. Va a revisar lo que pasó con este trueque.');
  }

  async contactar(t: TruequeVista): Promise<void> {
    const problema = await this.srv.abrirWhatsAppTrueque(t);
    if (problema) {
      this.aviso.set(problema);
    }
  }

  // foto de la publicacion del trueque (la primera imagen)
  imagenDe(t: TruequeVista): string {
    for (const p of this.srv.todas()) {
      if (p.id === t.publicacionId) {
        return p.imagen;
      }
    }
    return '/Logo-xchango/logo.png';
  }

  claseEstado(estado: string): string {
    // cancelado usa el mismo color de rechazado
    if (estado === 'cancelado') {
      return 'chip chip--rechazado';
    }
    return 'chip chip--' + estado;
  }

  // con esto Angular no vuelve a dibujar todo cuando la lista se actualiza sola (evita el parpadeo)
  trackPorId(_indice: number, item: any): string {
    return item.id;
  }
}
