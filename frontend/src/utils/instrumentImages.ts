import type { ProductoResponseDTO } from '../types';

/**
 * Resuelve la ruta estática de la imagen de referencia de cada instrumento
 * en `/images/instrumentos/` según SKU, nombre, modelo o categoría.
 */
export function getInstrumentImage(
  producto?: Partial<ProductoResponseDTO> | null
): string {
  if (!producto) {
    return '/images/instrumentos/guitarra-acustica.png';
  }

  const sku = (producto.sku || '').toLowerCase();
  const nombre = (producto.nombre || '').toLowerCase();
  const modelo = (producto.modelo || '').toLowerCase();
  const categoria = (producto.categoria?.nombre || '').toLowerCase();
  const text = `${sku} ${nombre} ${modelo} ${categoria}`;

  if (text.includes('ukelele') || text.includes('ukl')) {
    return '/images/instrumentos/ukelele.png';
  }
  if (text.includes('bajo')) {
    return '/images/instrumentos/bajo-electrico.png';
  }
  if (text.includes('violín') || text.includes('violin')) {
    return '/images/instrumentos/violin.png';
  }
  if (
    text.includes('eléctrica') ||
    text.includes('electrica') ||
    text.includes('stratocaster') ||
    text.includes('les paul') ||
    text.includes('telecaster')
  ) {
    return '/images/instrumentos/guitarra-electrica.svg';
  }
  if (
    text.includes('amplificador') ||
    text.includes('amp-') ||
    text.includes('prod-amp') ||
    text.includes('audio')
  ) {
    return '/images/instrumentos/amplificador.svg';
  }
  if (
    text.includes('piano') ||
    text.includes('teclado') ||
    text.includes('sintetizador') ||
    text.includes('prod-tec') ||
    text.includes('pno-')
  ) {
    return '/images/instrumentos/piano-digital.png';
  }
  if (
    text.includes('batería') ||
    text.includes('bateria') ||
    text.includes('percusión') ||
    text.includes('percusion') ||
    text.includes('v-drums') ||
    text.includes('prod-bat') ||
    text.includes('bat-')
  ) {
    return '/images/instrumentos/bateria.png';
  }
  if (text.includes('guitarra') || text.includes('gtr-') || text.includes('cuerda')) {
    return '/images/instrumentos/guitarra-acustica.png';
  }

  return '/images/instrumentos/guitarra-acustica.png';
}
