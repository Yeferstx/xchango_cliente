// validaciones que usan los formularios (publicar, editar, registro, informacion)
// cada funcion devuelve el mensaje de error, o '' si esta bien

// revisa un texto escrito por el usuario:
//  - que no este vacio ni sean solo espacios
//  - que tenga el largo minimo y maximo
//  - que tenga letras de verdad (al menos una vocal)
//  - que no tenga una palabra pegadisima (mas de 25 letras sin espacio)
//  - que no repita la misma letra muchas veces seguidas (ej: aaaaaa)
export function revisarTexto(texto: string, campo: string, minimo: number, maximo: number): string {
  let valor = '';
  if (texto) {
    valor = texto.trim();
  }

  if (valor.length === 0) {
    return campo + ' es obligatorio.';
  }

  if (valor.length < minimo) {
    return campo + ' debe tener al menos ' + minimo + ' caracteres.';
  }

  if (valor.length > maximo) {
    return campo + ' puede tener máximo ' + maximo + ' caracteres.';
  }

  // sin ninguna vocal y largo (ej: "gfdgfdg") es letras al azar
  // pero si es corto se deja, porque hay nombres como "TV LG" o "PS5"
  if (valor.length >= 6 && !/[aeiouáéíóúü]/i.test(valor)) {
    return campo + ' no parece un texto real, escribe palabras completas.';
  }

  const palabras = valor.split(/\s+/);
  for (const palabra of palabras) {
    if (palabra.length > 25) {
      return campo + ' tiene una palabra demasiado larga.';
    }
  }

  if (/(.)\1{4,}/.test(valor)) {
    return campo + ' tiene letras repetidas muchas veces.';
  }

  return '';
}

// nombres y apellidos: solo letras y espacios
export function revisarNombre(texto: string, campo: string): string {
  const error = revisarTexto(texto, campo, 2, 50);
  if (error) {
    return error;
  }
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(texto.trim())) {
    return campo + ' solo puede tener letras.';
  }
  return '';
}

// barrio: letras, numeros, espacios y algunos signos (ej: 20 de Julio, Etapa 2)
export function revisarBarrio(texto: string): string {
  let valor = '';
  if (texto) {
    valor = texto.trim();
  }
  if (valor.length < 3) {
    return 'El barrio debe tener al menos 3 caracteres.';
  }
  if (!/^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñÜü #.,-]+$/.test(valor)) {
    return 'El barrio solo puede tener letras y números.';
  }
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(valor)) {
    return 'El barrio debe tener letras.';
  }
  return '';
}

// deja solo los numeros de lo que escribio (para celular y documento)
export function soloNumeros(texto: string, maximo: number): string {
  if (!texto) {
    return '';
  }
  return texto.replace(/\D/g, '').slice(0, maximo);
}

// deja solo letras y espacios (para nombre y apellido)
export function soloLetras(texto: string): string {
  if (!texto) {
    return '';
  }
  return texto.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü ]/g, '');
}
