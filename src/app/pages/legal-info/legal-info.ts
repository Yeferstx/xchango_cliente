import { FondoLoginComponent } from '../../components/fondo-login/fondo-login';
import { FondoHomeComponent } from '../../components/fondo-home/fondo-home';
import { Component, computed, inject, input, output, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

// un pedazo de texto de una seccion
interface BloqueLegal {
  subtitulo?: string;
  texto?: string;
  lista?: string[];
}

// cada pestaña: terminos, ayuda, privacidad y contacto
interface SeccionLegal {
  id: string;
  icono: string;
  etiqueta: string;
  titulo: string;
  nota?: string;
  bloques: BloqueLegal[];
}

@Component({
  selector: 'app-legal-info',
  standalone: true,
  imports: [FondoLoginComponent, FondoHomeComponent, CommonModule, RouterLink],
  templateUrl: './legal-info.html',
  styleUrls: ['./legal-info.css'],
})
export class LegalInfo implements OnInit {
  seccionInicial = input<string>();
  volverAlFormulario = output<void>();
  private route = inject(ActivatedRoute);

  get volverAlPerfil(): boolean {
    return this.route.snapshot.queryParamMap.get('desde') === 'perfil';
  }

  ngOnInit(): void {
    // la seccion puede llegar desde el registro o por la url
    let seccion = this.seccionInicial();
    if (!seccion) {
      seccion = this.route.snapshot.queryParamMap.get('seccion') || '';
    }

    for (const s of this.secciones) {
      if (s.id === seccion) {
        this.cambiarPestana(seccion);
      }
    }
  }

  // tab activo. Cambia el contenido sin navegar a otra ruta
  pestanaActiva = signal('terminos');

  // los textos dicen solo lo que de verdad hace la plataforma
  secciones: SeccionLegal[] = [
    {
      id: 'terminos',
      icono: 'doc',
      etiqueta: 'Términos',
      titulo: 'Términos y condiciones de uso',
      nota: 'Versión vigente: 4 de diciembre de 2026',
      bloques: [
        {
          subtitulo: '1. Qué es XchanGo',
          texto: 'XchanGo es una plataforma web para intercambiar bienes y servicios sin dinero entre personas de Casanare. XchanGo solo pone en contacto a las personas: no vende, no compra, no recibe pagos y no hace envíos. Cada trueque es un acuerdo directo entre quienes participan en él.',
        },
        {
          subtitulo: '2. Aceptación',
          texto: 'Al crear una cuenta aceptas estos términos y la política de privacidad. Si no estás de acuerdo con alguno de ellos, no debes usar la plataforma. Cuando estos términos cambien se actualizará la fecha de la versión vigente.',
        },
        {
          subtitulo: '3. Cuenta y acceso',
          lista: [
            'Solo pueden registrarse personas mayores de 18 años.',
            'Los datos del registro (nombre, correo, teléfono de WhatsApp, municipio y fecha de nacimiento) deben ser reales y estar actualizados.',
            'Al publicar aceptas que las personas con sesión iniciada te escriban por WhatsApp al número de tu perfil para proponerte un trueque.',
            'Para entrar no se usa contraseña: XchanGo envía un código PIN a tu correo. No compartas ese código con nadie; quien lo tenga puede entrar a tu cuenta.',
            'Cada persona puede tener una sola cuenta y es responsable de lo que se haga con ella.',
          ],
        },
        {
          subtitulo: '4. Verificación de la cuenta',
          lista: [
            'Para enviar propuestas de trueque necesitas verificar tu cuenta con tu cédula de ciudadanía o cédula de extranjería.',
            'Debes escribir el número del documento y subir una foto de cada lado. Las fotos deben verse claras y ser de tu propio documento.',
            'Un moderador o administrador revisa el documento. Si lo aprueba, tu perfil muestra la insignia de "Verificado"; si lo rechaza, te llega una notificación y puedes volver a enviarlo.',
            'Un mismo documento solo puede estar en una cuenta. No se acepta un documento que ya esté en otra cuenta ni uno que pertenezca a una cuenta suspendida.',
            'Si te rechazan el documento 3 veces, ya no puedes volver a enviarlo y debes comunicarte con el equipo de XchanGo.',
            'Usar un documento ajeno o falso es motivo de suspensión de la cuenta.',
          ],
        },
        {
          subtitulo: '5. Publicaciones',
          lista: [
            'Puedes publicar bienes físicos, bienes digitales y servicios, con fotos y una descripción honesta del estado real de lo que ofreces.',
            'Las fotos deben ser del objeto o servicio que ofreces y no pueden ser engañosas.',
            'Puedes pausar, editar o eliminar tus publicaciones cuando quieras. Cuando un trueque se finaliza, la publicación deja de mostrarse.',
          ],
        },
        {
          subtitulo: '6. Lo que no está permitido publicar',
          lista: [
            'Armas, drogas, medicamentos con fórmula médica, animales y cualquier artículo cuya venta o intercambio esté prohibido por la ley colombiana.',
            'Productos robados, falsificados o que no te pertenezcan.',
            'Contenido sexual, violento, discriminatorio o que ofenda a otras personas.',
            'Publicaciones que pidan dinero, porque XchanGo es solo para trueques.',
            'Información falsa o engañosa sobre lo que se ofrece.',
          ],
        },
        {
          subtitulo: '7. Cómo funciona un trueque',
          lista: [
            'Quien está interesado envía una propuesta diciendo qué ofrece a cambio.',
            'El dueño de la publicación acepta o rechaza la propuesta. Si la acepta, las dos personas siguen la negociación por WhatsApp.',
            'El dueño de la publicación es quien marca el trueque como finalizado cuando el intercambio se hizo.',
            'Si algo salió mal, la otra persona puede usar la opción "Tuve un problema" para que un moderador lo revise.',
            'Si quien propuso ya hizo el intercambio, puede usar "Ya hicimos el trueque" para avisarle al dueño que lo finalice. Si pasan 3 días sin finalizarlo, XchanGo le recuerda al dueño.',
            'Después de un trueque las dos personas pueden calificarse de 1 a 5 estrellas. El promedio se muestra en el perfil.',
          ],
        },
        {
          subtitulo: '8. Responsabilidad',
          texto: 'XchanGo no es parte de los trueques y no garantiza el estado, la calidad ni la entrega de lo que se intercambia. Cada persona es responsable de revisar lo que recibe y de cumplir lo que acordó. Recomendamos verificar el perfil y las calificaciones de la otra persona y encontrarse en lugares públicos y de día.',
        },
        {
          subtitulo: '9. Reportes, advertencias y suspensiones',
          lista: [
            'Cualquier persona puede reportar una publicación indicando el motivo. Cada reporte tiene una gravedad (baja, media o alta) y lo revisa un moderador.',
            'Si se incumplen estos términos, el moderador puede eliminar la publicación, enviar una advertencia o suspender la cuenta. La persona recibe una notificación con el motivo.',
            'Una cuenta suspendida no puede entrar a la plataforma. Desde la pantalla de acceso puede escribir a un moderador para explicar su caso y pedir que se revise la suspensión.',
          ],
        },
      ],
    },
    {
      id: 'ayuda',
      icono: 'help',
      etiqueta: 'Ayuda',
      titulo: 'Centro de ayuda',
      bloques: [
        {
          texto: 'Aquí encuentras cómo usar XchanGo paso a paso.',
        },
        {
          subtitulo: 'Empezar',
          lista: [
            'Crear la cuenta: regístrate con tus datos y entra con el PIN que llega a tu correo. Si no lo ves, revisa la carpeta de spam.',
            'Verificar la cuenta: desde tu perfil, entra a "Verificar cuenta" y sube tu documento. Te llega una notificación cuando lo revisen.',
            'Publicar: usa el botón de publicar, elige si es un bien físico, digital o un servicio, agrega fotos claras y describe bien el estado.',
          ],
        },
        {
          subtitulo: 'Hacer un trueque',
          lista: [
            'Buscar: filtra por tipo, categoría y municipio, o guarda en favoritos lo que te interesa.',
            'Proponer: abre la publicación y escribe qué ofreces a cambio. Es obligatorio ofrecer algo.',
            'Seguir el trato: en "Mis trueques" ves si tu propuesta fue aceptada. Si la aceptan, sigue la conversación por WhatsApp.',
            'Finalizar: el dueño de la publicación marca el trueque como finalizado. Después pueden calificarse.',
          ],
        },
        {
          subtitulo: 'Si algo sale mal',
          lista: [
            'Reportar una publicación: en el detalle de la publicación usa "Reportar" y elige el motivo.',
            'Problema con un trueque: en "Mis trueques" usa "Tuve un problema" y cuenta qué pasó. Un moderador lo revisa.',
            'Cuenta suspendida: al intentar entrar verás el motivo y un espacio para hablar con un moderador.',
            'Avisos por correo: lo que te llega en notificaciones (propuestas, trueques aceptados o finalizados, verificación y avisos de tu cuenta) también te llega a tu correo.',
          ],
        },
      ],
    },
    {
      id: 'privacidad',
      icono: 'shield',
      etiqueta: 'Privacidad',
      titulo: 'Política de privacidad y tratamiento de datos',
      bloques: [
        {
          texto: 'XchanGo trata tus datos personales según la Ley 1581 de 2012 de protección de datos personales (Habeas Data) de Colombia. Al registrarte autorizas el uso de tus datos solo para lo que se explica aquí.',
        },
        {
          subtitulo: 'Qué datos guardamos',
          lista: [
            'Datos de registro: nombre, correo, teléfono de WhatsApp, municipio y fecha de nacimiento.',
            'Tu cédula (tipo, número y fotos de los dos lados), solo si verificas tu cuenta.',
            'Tus publicaciones, propuestas de trueque, calificaciones, favoritos y notificaciones.',
          ],
        },
        {
          subtitulo: 'Para qué los usamos',
          lista: [
            'Para que puedas entrar con el PIN y usar tu cuenta.',
            'Para mostrar tus publicaciones y tu perfil público (nombre, municipio, foto y calificaciones). Tu correo, dirección y fecha de nacimiento no se muestran.',
            'Tu número de WhatsApp no aparece escrito en la página, pero cuando publicas algo cualquier persona con sesión iniciada puede escribirte por WhatsApp desde tu publicación con el botón de contacto. Si un trueque es aceptado, las dos personas también pueden escribirse desde "Mis trueques". Si no quieres que te escriban, pausa o elimina tus publicaciones.',
            'Las fotos y el número de tu cédula solo los ven los moderadores y administradores para verificar tu cuenta. No se muestran en tu perfil ni a otros usuarios; en tu perfil solo aparece si estás verificado.',
            'Para revisar reportes y mantener la seguridad de la comunidad.',
          ],
        },
        {
          subtitulo: 'Lo que no hacemos',
          lista: [
            'No vendemos ni compartimos tus datos con otras empresas.',
            'No guardamos las conversaciones de WhatsApp: esas quedan solo en tu teléfono.',
          ],
        },
        {
          subtitulo: 'Tus derechos',
          texto: 'Puedes conocer, actualizar y corregir tus datos desde tu perfil en cualquier momento. También puedes eliminar tu cuenta cuando quieras desde Perfil, en "Datos de tu cuenta".',
        },
      ],
    },
    {
      id: 'contacto',
      icono: 'mail',
      etiqueta: 'Contacto',
      titulo: 'Contacto',
      bloques: [
        {
          texto: 'Estos son los canales para comunicarte con el equipo de XchanGo.',
        },
        {
          subtitulo: 'Dentro de la plataforma',
          lista: [
            'Reportar una publicación: desde el detalle de la publicación, con el botón "Reportar".',
            'Problema con un trueque: desde "Mis trueques", con la opción "Tuve un problema".',
            'Cuenta suspendida: desde la pantalla de acceso, con "Hablar con un moderador".',
          ],
        },
        {
          subtitulo: 'Tiempos de respuesta',
          texto: 'Los moderadores revisan los reportes, documentos y solicitudes en el orden en que llegan, empezando por los de gravedad alta. Te avisamos por medio de las notificaciones de tu cuenta.',
        },
      ],
    },
  ];

  seccionActiva = computed(() => {
    for (const s of this.secciones) {
      if (s.id === this.pestanaActiva()) {
        return s;
      }
    }
    return this.secciones[0];
  });

  cambiarPestana(id: string): void {
    this.pestanaActiva.set(id);
  }
}