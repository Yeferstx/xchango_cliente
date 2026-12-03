import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  signal
} from '@angular/core';

import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MetodoAcceso, ModoAuth } from './metodo-acceso/metodo-acceso';
import { TruequesService } from '../../services/trueques';
import { PublicacionVista } from '../../models/publicacion.model';

export interface Producto {
  imagen: string;
  nombre: string;
  ubicacion: string;
  fotoVertical?: boolean;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
  standalone: true,
  imports: [MetodoAcceso, RouterLink, FormsModule],
})
export class Login implements OnInit, OnDestroy {

  // productos destacados

  productos: Producto[] = [
    {
      imagen: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Bajaj_Pulsar_200_ns_grey_and_red.jpg/500px-Bajaj_Pulsar_200_ns_grey_and_red.jpg',
      nombre: 'Bajaj Pulsar NS 200',
      ubicacion: 'Maní',
      fotoVertical: true
    },
    {
      imagen: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&w=800&q=82',
      nombre: 'Cámara réflex Canon',
      ubicacion: 'Yopal'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1591342095434-162c707eb0ba?auto=format&w=800&q=82',
      nombre: 'Guitarra acústica',
      ubicacion: 'Yopal'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&w=800&q=82',
      nombre: 'Audífonos inalámbricos',
      ubicacion: 'Aguazul'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&w=800&q=82',
      nombre: 'Portátil Apple MacBook',
      ubicacion: 'Yopal'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&w=800&q=82',
      nombre: 'Bicicleta urbana',
      ubicacion: 'Maní'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&w=800&q=82',
      nombre: 'Chaqueta de cuero negra',
      ubicacion: 'Yopal'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&w=800&q=82',
      nombre: 'Sofá de tela',
      ubicacion: 'Yopal'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&w=800&q=82',
      nombre: 'PlayStation 5',
      ubicacion: 'Villanueva'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&w=800&q=82',
      nombre: 'Gafas de sol',
      ubicacion: 'Aguazul'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&w=800&q=82',
      nombre: 'Jean clásico',
      ubicacion: 'Yopal'
    },
    {
      imagen: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&w=800&q=82',
      nombre: 'Camisetas casuales',
      ubicacion: 'Yopal'
    }
  ];

  // configuracion

  private visibles = 4;

  private intervalo = 5000;

  // fundido corto para que no se vean las tarjetas en blanco
  private duracionFundido = 260;

  // timers

  private timerCarrusel?: ReturnType<typeof setInterval>;

  private timerFundido?: ReturnType<typeof setTimeout>;
  private timerReaparicion?: ReturnType<typeof setTimeout>;

  // estados carrusel

  inicio = signal(0);

  atenuado = signal(false);

  cambiando = signal(false);

  pausado = signal(false);

  // estado modal de autenticacion

  modalAbierto = signal(false);

  modoAuth = signal<ModoAuth>('login');

  // BUSCADOR Y REDES SOCIALES (sin sesion)

  terminoBusqueda = '';

  redesSocialesAbiertas = signal(false);

  // abre o cierra el menu de redes sociales
  abrirRedesSociales(): void {
    if (this.redesSocialesAbiertas()) {
      this.redesSocialesAbiertas.set(false);
    } else {
      this.redesSocialesAbiertas.set(true);
    }
  }

  // si se da clic en cualquier otra parte se cierra el menu
  @HostListener('document:click')
  cerrarRedesSociales(): void {
    this.redesSocialesAbiertas.set(false);
  }

  private servicio = inject(TruequesService);

  // true si llega de cerrar sesion (?salio=1), para mostrar el aviso rapido
  salio = inject(ActivatedRoute).snapshot.queryParamMap.get('salio') === '1';

  // cada vez que escribe en el buscador se piden las publicaciones (solo la primera vez)
  escribirBusqueda(): void {
    this.servicio.cargar();
  }

  // publicaciones que coinciden con lo que escribio, maximo 4
  get resultadosBusqueda(): PublicacionVista[] {
    const termino = this.terminoBusqueda.trim().toLowerCase();
    const resultado: PublicacionVista[] = [];
    if (!termino) {
      return resultado;
    }
    for (const p of this.servicio.publicaciones()) {
      if (p.estado !== 'activa') {
        continue;
      }
      const titulo = p.titulo.toLowerCase();
      const ciudad = p.ciudad.toLowerCase();
      if (titulo.includes(termino) || ciudad.includes(termino)) {
        resultado.push(p);
      }
      if (resultado.length === 4) {
        break;
      }
    }
    return resultado;
  }

  // true mientras llegan las publicaciones
  get buscando(): boolean {
    return this.servicio.cargando();
  }

  // abre la publicacion que eligio en los resultados
  verPublicacion(id: string): void {
    this.router.navigate(['/trueque', id]);
  }

  explorarComoInvitado(): void {
    this.router.navigate(['/home']);
  }

  // el buscador del hero tambien funciona sin haber iniciado sesion
  buscarComoInvitado(): void {
    const termino = this.terminoBusqueda.trim();
    if (termino) {
      this.router.navigate(['/home'], { queryParams: { buscar: termino } });
    } else {
      this.router.navigate(['/home']);
    }
  }

  // productos visibles

  productosVisibles = computed<Producto[]>(() => {

    const lista = this.productos;

    const posicion = this.inicio();

    const resultado: Producto[] = [];

    // siempre se muestran 4 productos, al llegar al final se vuelve al inicio

    for (let i = 0; i < this.visibles; i++) {

      resultado.push(
        lista[(posicion + i) % lista.length]
      );

    }

    return resultado;

  });

  // punto del carrusel que se pinta (son 4 puntos)
  puntoActivo = computed(() => {
    const productosPorPunto = Math.ceil(this.productos.length / 4);
    let punto = Math.floor(this.inicio() / productosPorPunto);
    if (punto > 3) {
      punto = 3;
    }
    return punto;
  });

  // ciclo de vida

  ngOnInit(): void {

    this.iniciarCarrusel();

  }

  ngOnDestroy(): void {

    this.detenerCarrusel();

  }

  // pausar

  pausar(): void {

    this.pausado.set(true);

  }

  reanudar(): void {

    this.pausado.set(false);

  }

  // modal de autenticacion

  abrirModal(modo: ModoAuth): void {

    this.modoAuth.set(modo);
    this.modalAbierto.set(true);

  }

  cerrarModal(): void {

    this.modalAbierto.set(false);

  }

  cambiarModoAuth(modo: ModoAuth): void {

    this.modoAuth.set(modo);

  }

  private router = inject(Router);

  continuarConCorreo(): void {
    this.cerrarModal();

    if (this.modoAuth() === 'registro') {
      this.router.navigate(['/formulario']);
    } else {
      this.router.navigate(['/acceso']);
    }
  }

  // iniciar

  private iniciarCarrusel(): void {

    if (this.productos.length <= this.visibles) {
      return;
    }

    this.timerCarrusel = setInterval(() => {

      if (this.pausado() || this.cambiando()) {
        return;
      }

      this.avanzar();

    }, this.intervalo);

  }

  // flechas del carrusel

  siguienteProducto(): void {
    this.avanzar(1);
  }

  anteriorProducto(): void {
    this.avanzar(-1);
  }

  // avanzar (paso 1 va hacia adelante y -1 hacia atras)

  private avanzar(paso: number = 1): void {

    if (this.cambiando()) {
      return;
    }

    this.cambiando.set(true);

    // 1. se desaparecen

    this.atenuado.set(true);

    this.timerFundido = setTimeout(() => {

      // 2. se avanza un producto, al final vuelve al inicio

      this.inicio.update(valor => (valor + paso + this.productos.length) % this.productos.length);

      // 3. vuelven a aparecer

      this.timerReaparicion = setTimeout(() => {

        this.atenuado.set(false);

        this.cambiando.set(false);

      }, 20);

    }, this.duracionFundido);

  }

  // detener

  private detenerCarrusel(): void {

    if (this.timerCarrusel) {

      clearInterval(this.timerCarrusel);

      this.timerCarrusel = undefined;

    }

    if (this.timerFundido) {

      clearTimeout(this.timerFundido);

      this.timerFundido = undefined;

    }

    if (this.timerReaparicion) {

      clearTimeout(this.timerReaparicion);

      this.timerReaparicion = undefined;

    }

  }

}