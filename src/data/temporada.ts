/**
 * ═══════════════════════════════════════════════════════════════
 *  TEMPORADA — cambia aquí la temática del sitio.
 *
 *  'normal'  → logo de siempre, sin adornos.
 *  'navidad' → logo navideño (gorro de Santa, luces y nieve), serie de
 *              luces y nieve en el encabezado y saludo "¡Felices fiestas!".
 *
 *  Para regresar a la normalidad (por ejemplo, después del 6 de enero):
 *  cambia TEMPORADA_ACTIVA a 'normal', haz commit y push. Para el próximo
 *  diciembre, vuelve a ponerla en 'navidad'. Nada más cambia.
 * ═══════════════════════════════════════════════════════════════
 */
import type { ImageMetadata } from 'astro';
import logoNormal from '../assets/brand/logo-insignia.png';
import logoNavidad from '../assets/brand/temporadas/logo-navidad.png';

export type NombreTemporada = 'normal' | 'navidad';

export const TEMPORADA_ACTIVA: NombreTemporada = 'navidad';

export interface Temporada {
  nombre: NombreTemporada;
  /** Logo para el sitio (Astro lo optimiza). */
  logo: ImageMetadata;
  /** El mismo logo en disco, para las imágenes de la carta y el letrero QR. */
  archivoLogo: string;
  /** Texto alternativo del logo. */
  altLogo: string;
  /**
   * El logo navideño trae adornos alrededor de la moneda: se muestra un poco más
   * grande para que la moneda conserve su tamaño.
   */
  escalaLogo: number;
  /** Frase de brocha bajo el lema del encabezado (null = sin frase). */
  saludo: string | null;
  /** Serie de luces y nieve en el encabezado. */
  adornos: boolean;
}

export const TEMPORADAS: Record<NombreTemporada, Temporada> = {
  normal: {
    nombre: 'normal',
    logo: logoNormal,
    archivoLogo: 'src/assets/brand/logo-insignia.png',
    altLogo: 'Logo de Mariscos El Chiapas Sonora: camarón con sombrero sobre una moneda de cobre',
    escalaLogo: 1,
    saludo: null,
    adornos: false,
  },
  navidad: {
    nombre: 'navidad',
    logo: logoNavidad,
    archivoLogo: 'src/assets/brand/temporadas/logo-navidad.png',
    altLogo: 'Logo navideño de Mariscos El Chiapas Sonora: camarón con gorro de Santa sobre una moneda de cobre con luces',
    escalaLogo: 1420 / 1240,
    saludo: '¡Felices fiestas!',
    adornos: true,
  },
};

export const temporada: Temporada = TEMPORADAS[TEMPORADA_ACTIVA];
