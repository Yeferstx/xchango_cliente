import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { API_URL, leerToken } from '../config/api';
import { AdminsAdminService } from '../services/admin/admins-admin.service';
import { TruequesService } from '../services/trueques';

// el mismo texto que manda el MID cuando la cuenta esta suspendida
export const CUENTA_SUSPENDIDA = 'Tu cuenta está suspendida.';

// manda el token en cada peticion al MID y cierra la sesion si vence
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL)) {
    return next(req);
  }

  const esAdmin = req.url.startsWith(API_URL + '/admin');
  const token = leerToken(esAdmin);

  // si hay token se copia la peticion y se le agrega en la cabecera
  let peticion = req;
  if (token) {
    peticion = req.clone({ setHeaders: { Authorization: 'Bearer ' + token } });
  }

  const router = inject(Router);
  const admins = inject(AdminsAdminService);
  const trueques = inject(TruequesService);

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      const esLogin = req.url.includes('/auth/');

      if (error.status === 401 && token && !esLogin) {
        if (esAdmin) {
          admins.logout();
          router.navigate(['/admin/login']);
        } else {
          trueques.cerrarSesion();
        }
      }

      // si lo suspendieron mientras estaba adentro se le cierra la sesion
      // y se manda a entrar, donde puede hablar con un moderador
      let mensaje = '';
      if (error.error && error.error.mensaje) {
        mensaje = error.error.mensaje;
      }
      if (error.status === 403 && mensaje === CUENTA_SUSPENDIDA && token && !esAdmin) {
        trueques.cerrarSesion();
        router.navigate(['/acceso'], { queryParams: { suspendida: 1 } });
      }
      return throwError(() => error);
    }),
  );
};
