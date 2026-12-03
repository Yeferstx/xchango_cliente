// dice si el clic fue "afuera", en lo desenfocado, y no encima de una tarjeta
// cuenta como afuera:
//  - el velo del fondo
//  - un contenedor de pagina marcado con la clase "zona-fondo"
//  - la pagina misma (la etiqueta que va justo despues del router-outlet)
export function tocoAfuera(elemento: any): boolean {
  if (!elemento || !elemento.classList) {
    return false;
  }
  if (elemento.classList.contains('velo') || elemento.classList.contains('zona-fondo')) {
    return true;
  }
  const anterior = elemento.previousElementSibling;
  if (anterior && anterior.tagName === 'ROUTER-OUTLET') {
    return true;
  }
  return false;
}
