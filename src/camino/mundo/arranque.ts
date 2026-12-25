/** Decide si este equipo ve el mundo en 3D o las imágenes, y lo enciende sin frenar la página. */
import { abrirTelon } from '../../lib/telon';
import { alEntrar, esperar } from '../../lib/viaje';
import type { Cual } from './motor';
import { hechas, montar, pedir3D } from './pagina';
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
let encendido = false;
/** Los modelos que se ven al entrar ya están construidos. */
const yaHechos = (marco: HTMLElement) => [...marco.querySelectorAll<HTMLElement>('[data-isla]')].filter((p) => { const r = p.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).every((p) => hechas.has(p.dataset.isla!));
/** Monta un lienzo si el equipo puede. Si falla, se quedan las imágenes. */
async function encender(marco: HTMLElement, cual: Cual, vida: AbortSignal, listos = false) {
  if (leer('3d') === 'si') marco.dataset.forzar = '';
  try {
    await montar(cual, marco, vida);
    if (vida.aborted || cual !== 'mundo') return;
    // Si venía de otra pantalla y los modelos ya estaban, no hace falta fundir la fotografía
    if (listos) marco.dataset.ya = '';
    encendido = true;
  } catch (e) {
    console.warn('No se ha podido mostrar el 3D. Se quedan las imágenes.', e);
    delete marco.dataset.activo;
  } finally { if (cual === 'mundo') void abrirTelon(); }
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
  // La primera vez, en cuanto se ve la fotografía de la isla. Mientras, el motor se va descargando
  pedir3D();
  const fotos = [...marco.querySelectorAll<HTMLImageElement>('[data-isla] img')].filter((f) => f.loading !== 'lazy');
  void Promise.race([Promise.allSettled(fotos.map((f) => f.decode())), new Promise((r) => setTimeout(r, 2500))])
    .then(() => requestAnimationFrame(() => setTimeout(() => { if (!vida.aborted) void encender(marco, 'mundo', vida); })));
});

/** Para lo que está más abajo: no se carga hasta que falta poco para verlo. */
export function cuandoSeAcerque(marco: HTMLElement, vida: AbortSignal) {
  if (!quiere3D()) return;
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); void encender(marco, 'vitrina', vida); } }, { rootMargin: '2600px' });
  o.observe(marco);
  vida.addEventListener('abort', () => o.disconnect());
}
