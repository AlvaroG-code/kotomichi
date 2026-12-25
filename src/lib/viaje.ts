/**
 * Pasar de una pantalla a otra sin recargar la web: el 3D sigue encendido y los modelos ya están puestos al llegar.
 * Lo carga Base.astro en todas las páginas. Sin JavaScript, los enlaces funcionan como siempre.
 */

/** Prepara una pantalla cada vez que se entra en ella. `vida` termina al salir: ahí se paran relojes y escuchas. */
export function alEntrar(selector: string, montar: (el: HTMLElement, vida: AbortSignal) => void) {
  const vistos = new WeakSet<HTMLElement>();
  const ver = () => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el || vistos.has(el)) return;
    vistos.add(el);
    const vida = new AbortController();
    document.addEventListener('astro:before-swap', () => vida.abort(), { once: true });
    montar(el, vida.signal);
  };
  document.addEventListener('astro:after-swap', ver);
  document.addEventListener('astro:page-load', ver);
  ver();
}

/** Lo que conviene tener listo antes de enseñar la pantalla nueva. */
const esperas = new Set<Promise<unknown>>();
export function esperar(p: Promise<unknown>) { const q = p.catch(() => {}).finally(() => esperas.delete(q)); esperas.add(q); }

const HORAS: Record<string, string> = { manana: '0.1', tarde: '0', ocaso: '0.55', noche: '1' };
export const horaDe = (momento: string) => HORAS[momento];

const w = window as Window & { kotomichiViaje?: boolean };
if (!w.kotomichiViaje) {
  w.kotomichiViaje = true;
  // El tema y las animaciones los pone un guion al cargar: al cambiar de página se conservan
  document.addEventListener('astro:before-swap', (e) => {
    const nueva = (e as Event & { newDocument: Document }).newDocument.documentElement.dataset, { tema, animaciones } = document.documentElement.dataset;
    if (tema) nueva.tema = tema;
    if (animaciones) nueva.animaciones = animaciones;
  });
  // Mientras cambia, el navegador enseña la pantalla anterior. Se espera un momento a que el 3D pinte su primer cuadro
  const cambiar = document.startViewTransition?.bind(document) as ((f: () => unknown) => ViewTransition) | undefined;
  if (cambiar) document.startViewTransition = ((f: () => unknown) => cambiar(async () => {
    await f();
    await Promise.race([Promise.all(esperas), new Promise((r) => setTimeout(r, 250))]);
  })) as typeof document.startViewTransition;
}
