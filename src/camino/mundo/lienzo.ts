/**
 * Coloca el lienzo en la página. En ordenador acompaña a la pantalla (sticky). En móvil va pegado al papel y
 * es algo más alto que la pantalla: el dedo mueve lienzo y textos a la vez, así que las islas no tiemblan
 * al bajar aunque se pierda algún cuadro. Solo cambia de sitio cuando la pantalla se acerca a su borde.
 */
import * as THREE from 'three';
import { ligero } from './equipo';

/** Parte de pantalla que sobra por arriba y por abajo. */
const SOBRA = ligero ? 0.2 : 0;
/** Cuánto se ve, como mucho, desde el centro de la pantalla (en pantallas). */
export const ALCANCE = 0.5 + SOBRA * 1.6;
/** En reposo, en el móvil se pinta a 30 cuadros: el vaivén es lento y así no se calienta. */
const REPOSO = ligero ? 30 : 0;

export function crearLienzo(marco: HTMLElement, canvas: HTMLCanvasElement, render: THREE.WebGLRenderer, camara: THREE.PerspectiveCamera) {
  let ancho = 0, alto = 0, alzada = 0, sitio = -1, antes = NaN, movido = 0, pintado = 0;
  const regla = document.createElement('div');
  if (ligero) {
    canvas.dataset.pegado = '';
    regla.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
    marco.append(regla);
  }
  return {
    /** Devuelve falso si todavía no hay sitio donde pintar. */
    medir(densidad: number) {
      const largo = marco.clientHeight, w = canvas.clientWidth, h = ligero ? regla.offsetHeight : canvas.clientHeight;
      if (!w || !h) return false;
      ancho = w; alto = h; sitio = -1; pintado = 0;
      alzada = ligero ? Math.min(Math.max(largo, 1), Math.round(h * (1 + 2 * SOBRA))) : h;
      if (ligero) canvas.style.height = `${alzada}px`;
      render.setPixelRatio(densidad);
      render.setSize(ancho, alzada, false);
      camara.aspect = ancho / alto;
      camara.updateProjectionMatrix();
      return true;
    },
    /** Cuánto se ha bajado dentro del marco. En móvil, además, lleva el lienzo a su sitio. */
    colocar(ahora: number) {
      const m = marco.getBoundingClientRect(), largo = m.height;
      const arriba = ligero ? Math.min(Math.max(0, -m.top), Math.max(0, largo - alto)) : canvas.getBoundingClientRect().top - m.top;
      if (Math.abs(m.top - antes) > 0.5) movido = ahora;
      antes = m.top;
      if (ligero) {
        const ideal = Math.min(Math.max(0, arriba - alto * SOBRA), Math.max(0, largo - alzada));
        if (sitio < 0 || Math.abs(ideal - sitio) > alto * SOBRA * 0.6) { sitio = ideal; canvas.style.transform = `translateY(${sitio}px)`; }
        camara.setViewOffset(ancho, alto, 0, sitio - arriba, ancho, alzada);
      }
      return { arriba, techo: m.top + arriba, izquierda: m.left };
    },
    /** Nadie está moviendo la página: buen momento para construir. */
    quieto: (ahora: number) => ahora - movido > 160,
    /** Falso cuando este cuadro se puede saltar. */
    toca(ahora: number) {
      if (REPOSO && ahora - movido > 500 && ahora - pintado < 1000 / REPOSO - 6) return false;
      pintado = ahora;
      return true;
    },
    quitar() { regla.remove(); delete canvas.dataset.pegado; canvas.style.height = canvas.style.transform = ''; },
  };
}

/** Mira si el equipo va sobrado. Mejor empezar un poco menos nítido y fluido que al revés. */
export function vigilar(marco: HTMLElement, pasos: (() => void)[], imagenes: () => void) {
  let suma = 0, cuenta = 0, avisos = 0;
  return (ms: number, vale: boolean) => {
    if (!vale || ms > 250) return true;
    suma += ms;
    if (++cuenta < 90) return true;
    const media = suma / cuenta;
    marco.dataset.milisegundos = media.toFixed(1);
    suma = cuenta = 0;
    if (marco.dataset.forzar !== undefined) return true;
    // Con el ahorro de batería, un iPhone pinta a 30 cuadros (33 ms) aunque vaya sobrado: eso no quita el 3D
    if (avisos < pasos.length) { if (media > 25) pasos[avisos++](); } else if (media > 42) { imagenes(); return false; }
    return true;
  };
}
/** Nitidez: la pantalla de un iPhone tiene tres puntos por píxel y pintarlos todos no se aprecia, solo se calienta. */
export const nitidez = () => Math.min(devicePixelRatio, ligero ? 1.5 : 1.75);
