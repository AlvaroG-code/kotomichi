/** Decide si este equipo ve el mundo en 3D o las imágenes, y lo enciende sin frenar la página. */
import { alEntrar, esperar } from '../../lib/viaje';
import type { Cual } from './motor';
const leer = (k: string) => { try { return localStorage.getItem(`kotomichi:${k}`); } catch { return null; } };

/** Lo que ha elegido la persona, y lo que dice el equipo de sí mismo. */
function quiere3D(): boolean {
  const eleccion = leer('3d');
  if (eleccion === 'no') return false;
  if (eleccion === 'si') return true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || leer('animaciones') === 'no') return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !(n.connection?.saveData || (n.deviceMemory ?? 8) < 4 || (n.hardwareConcurrency ?? 8) < 4);
}
/** Pregunta por la tarjeta gráfica. Detiene la página un momento, así que solo se usa si el 3D no va en su propio hilo. */
let puede: boolean | undefined;
const hayGrafica = () => (puede ??= (() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return false;
  const tarjeta = gl.getExtension('WEBGL_debug_renderer_info'), nombre = tarjeta ? String(gl.getParameter(tarjeta.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return leer('3d') === 'si' || !/swiftshader|llvmpipe|software|basic render/i.test(nombre);
})());

let encendido = false, pagina: typeof import('./pagina') | undefined;
/** Los modelos que se ven al entrar ya están construidos. */
const yaHechos = (marco: HTMLElement) => [...marco.querySelectorAll<HTMLElement>('[data-isla]')].filter((p) => { const r = p.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).every((p) => pagina!.hechas.has(p.dataset.isla!));
/** Monta un lienzo si el equipo puede. Si falla, se quedan las imágenes. */
async function encender(marco: HTMLElement, cual: Cual, vida: AbortSignal, listos = false) {
  if (leer('3d') === 'si') marco.dataset.forzar = '';
  try {
    pagina ??= await import('./pagina');
    await pagina.montar(cual, marco, vida, hayGrafica);
    if (vida.aborted || cual !== 'mundo') return;
    // Si venía de otra pantalla y los modelos ya estaban, no hace falta fundir la fotografía
    if (listos) marco.dataset.ya = '';
    encendido = true;
  } catch (e) {
    console.warn('No se ha podido mostrar el 3D. Se quedan las imágenes.', e);
    delete marco.dataset.activo;
  }
}

alEntrar('[data-mundo]', (marco, vida) => {
  if (!quiere3D()) return;
  if (marco.dataset.hora === undefined && document.documentElement.dataset.tema === 'oscuro') marco.dataset.hora = '0.85';
  if (encendido) {
    // Si aún no están, se enseña ya la página con sus fotografías
    const listos = yaHechos(marco), puesto = encender(marco, 'mundo', vida, listos);
    if (listos) esperar(puesto);
    return;
  }
  // La primera vez, después de que la página esté pintada
  const ya = () => setTimeout(() => { if (!vida.aborted) void encender(marco, 'mundo', vida); }, 60);
  if (document.readyState === 'complete') ya(); else addEventListener('load', ya, { once: true, signal: vida });
});

/** Para lo que está más abajo: no se carga hasta que falta poco para verlo. */
export function cuandoSeAcerque(marco: HTMLElement, vida: AbortSignal) {
  if (!quiere3D()) return;
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); void encender(marco, 'vitrina', vida); } }, { rootMargin: '2600px' });
  o.observe(marco);
  vida.addEventListener('abort', () => o.disconnect());
}
