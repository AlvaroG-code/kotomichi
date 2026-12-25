/** Decide si este equipo ve el mundo en 3D o las imágenes, y lo carga sin frenar la página. */
import { ligero } from './equipo';
const leer = (k: string) => { try { return localStorage.getItem(`kotomichi:${k}`); } catch { return null; } };

let decidido: boolean | undefined;
export const quiere3D = () => (decidido ??= decidir());
function decidir(): boolean {
  const eleccion = leer('3d');
  if (eleccion === 'no') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return false;
  const tarjeta = gl.getExtension('WEBGL_debug_renderer_info');
  const nombre = tarjeta ? String(gl.getParameter(tarjeta.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (eleccion === 'si') return true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || leer('animaciones') === 'no') return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData || (n.deviceMemory ?? 8) < 4 || (n.hardwareConcurrency ?? 8) < 4) return false;
  return !/swiftshader|llvmpipe|software|basic render/i.test(nombre);
}

type Montar = (canvas: HTMLCanvasElement, imagenes: () => void) => Promise<unknown>;
/** Monta un lienzo si el equipo puede. Si falla, se quedan las imágenes. */
async function encender(marco: HTMLElement, montar: Montar) {
  const canvas = marco.querySelector<HTMLCanvasElement>(':scope > canvas')!, imagenes = () => { delete marco.dataset.activo; };
  if (leer('3d') === 'si') marco.dataset.forzar = '';
  try {
    await montar(canvas, imagenes);
    marco.dataset.activo = '';
  } catch (e) {
    console.warn('No se ha podido mostrar el 3D. Se quedan las imágenes.', e);
    imagenes();
  }
}

export function arrancar() {
  const marco = document.querySelector<HTMLElement>('[data-mundo]');
  if (!marco || !quiere3D()) return;
  if (document.documentElement.dataset.tema === 'oscuro') marco.dataset.hora = '0.85';
  const cargar = () => encender(marco, async (canvas, imagenes) => { const { montarMundo } = await import('./escena'); await montarMundo(marco, canvas, imagenes); });
  const enCalma = () => ('requestIdleCallback' in window ? requestIdleCallback(cargar, { timeout: 1200 }) : setTimeout(cargar, 200));
  // En el móvil la portada se enciende al primer toque o al bajar, para que abra rápido con datos
  const alTocar = () => { const fin = new AbortController(), ya = () => { fin.abort(); cargar(); }; for (const t of ['scroll', 'pointerdown', 'touchstart'] as const) addEventListener(t, ya, { signal: fin.signal, passive: true }); };
  const empezar = ligero && marco.querySelector('[data-isla=portada]') ? alTocar : enCalma;
  if (document.readyState === 'complete') empezar(); else addEventListener('load', empezar, { once: true });
}

/** Para lo que está más abajo: no se carga hasta que falta poco para verlo. */
export function cuandoSeAcerque(marco: HTMLElement, montar: Montar) {
  if (!quiere3D()) return;
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); void encender(marco, montar); } }, { rootMargin: '1100px' });
  o.observe(marco);
}
