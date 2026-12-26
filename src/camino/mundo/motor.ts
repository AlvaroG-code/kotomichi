/**
 * Lo que se dicen la página y el 3D. La página mide y escucha (pagina.ts); el motor construye y pinta
 * (escena.ts y vitrina.ts), casi siempre en otro hilo (obrero.ts).
 */
import * as THREE from 'three';
import { ligero } from './equipo';
import type { Gesto } from './habitacion';

export type Cual = 'mundo' | 'vitrina';
/** Lo que cuenta animar.ts en cada sílaba o palabra que suena. */
export interface Mora { i: number; n: number; alta?: boolean; larga?: boolean; final?: boolean }
export interface Caja { x: number; y: number; w: number; h: number }
export interface Inicial {
  forzar: boolean;
  piezas: { id: string; girar: boolean; gesto?: Gesto }[];
  zonas: string[];
}
/** Cambia al redimensionar. Las cajas se miden desde la esquina del marco. */
export interface Medidas { ancho: number; alto: number; alzada: number; largo: number; puntos: number; piezas: Caja[]; zonas: { y: number; h: number }[]; /** Una sección que tapa el cielo a media altura, como el bento de la portada: lo que va por debajo baja lo que mide. */ corte?: { y: number; h: number } }
/** Cambia en cada cuadro. */
export interface Cuadro {
  paso: number; quieto: boolean;
  /** Lo que debería tardar un cuadro ahora mismo, según si está en reposo. */
  debido: number;
  /** Hay tiempo de sobra para ir preparando otras pantallas. */
  reposo: boolean;
  /** Cuánto se ha bajado dentro del marco y dónde empieza el lienzo. */
  arriba: number; sitio: number;
  raton: { x: number; y: number }; ventana: { w: number; h: number }; hora?: number;
  /** Solo la vitrina: dónde está cada figura en la ventana, y la esquina de la pantalla dentro del marco. */
  figuras?: (Caja & { dentro: boolean; paso: number })[]; techo: number; izquierda: number;
}
export type Suceso =
  | { t: 'encima'; i: number; si: boolean } | { t: 'girar'; i: number; d: number } | { t: 'gesto'; i: number; g: Gesto }
  | { t: 'mora'; i: number; m: Mora } | { t: 'toque'; i: number };
export type Aviso = { t: 'lista'; i: number } | { /** Isla construida, aunque sea de otra pantalla. */ t: 'hecha'; id: string } | { t: 'fallo' } | { t: 'ms'; ms: number };
export interface Motor {
  /** Entra en una pantalla. Lo construido en las anteriores se conserva. */
  empezar(i: Inicial): void; medir(m: Medidas): void;
  /** Devuelve falso si todavía no hay nada que enseñar. */
  pintar(c: Cuadro): boolean;
  /** Suelta el lienzo mientras no se ve: a tamaño de móvil son más de 100 MB. Con `medir` vuelve a su tamaño. */
  dormir(): void;
  suceso(s: Suceso): void; quitar(): void;
}
export type Crear = (canvas: HTMLCanvasElement, avisar: (a: Aviso) => void) => Promise<Motor>;

/** Parte de pantalla que sobra por arriba y por abajo del lienzo. */
export const SOBRA = 0.2;
/** Cuánto se ve, como mucho, desde el centro de la pantalla (en pantallas). */
export const ALCANCE = 0.5 + SOBRA * 1.6;

/** Nitidez: la pantalla de un iPhone tiene tres puntos por píxel. Con dos y medio y los bordes suavizados ya se ve igual de definido. */
export const nitidez = (puntos: number) => Math.min(puntos, ligero ? 2.5 : 1.75);
/** A lo que baja, paso a paso, si el equipo no puede. */
export const REBAJAS = ligero ? [2, 1.5] : [1];
/** Ajusta el dibujo a la pantalla. El lienzo es más alto, pero la perspectiva es la de la pantalla. */
export function encajar(render: THREE.WebGLRenderer, camara: THREE.PerspectiveCamera, m: Medidas, densidad: number) {
  render.setPixelRatio(densidad);
  render.setSize(m.ancho, m.alzada, false);
  camara.aspect = m.ancho / m.alto;
}
export const enfocar = (camara: THREE.PerspectiveCamera, m: Medidas, c: Cuadro) => camara.setViewOffset(m.ancho, m.alto, 0, c.sitio - c.arriba, m.ancho, m.alzada);

/** Milisegundos por cuadro a partir de los que se ve a tirones. En el móvil, 30 cuadros seguidos valen. */
const LENTO = ligero ? 36 : 25;
/** Mira si el equipo va sobrado. Mejor empezar un poco menos nítido y fluido que al revés. */
export function vigilar(forzar: () => boolean, pasos: (() => void)[], avisar: (a: Aviso) => void) {
  let suma = 0, cuenta = 0, avisos = 0, exceso = 0;
  return (ms: number, debido: number, vale: boolean) => {
    if (!vale || ms > 250) return;
    // En reposo se pinta a 30 cuadros a propósito, y con el ahorro de batería el iPhone también: eso no es ir lento
    suma += ms; exceso += ms / Math.max(LENTO, debido * 1.5);
    if (++cuenta < 90) return;
    const media = suma / cuenta, falta = exceso / cuenta;
    suma = cuenta = exceso = 0;
    avisar({ t: 'ms', ms: media });
    if (forzar()) return;
    if (avisos < pasos.length) { if (falta > 1) pasos[avisos++](); } else if (falta > 42 / LENTO) avisar({ t: 'fallo' });
  };
}
