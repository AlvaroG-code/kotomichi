/** Termina de abrir el rollo de la entrada (Telon.astro) cuando la pantalla está lista. Si algo va mal, se abre igual. */
const html = document.documentElement;
const MINIMO = 900, TOPE = 8000;
let abierto = false, avisar = () => {};
/** Se cumple cuando empieza a verse la pantalla: hasta entonces no arrancan los ejemplos, para que nadie se los pierda. */
export const aLaVista = html.dataset.telon === undefined ? Promise.resolve() : new Promise<void>((r) => { avisar = r; });

export async function abrirTelon(yaMismo = false) {
  if (abierto || html.dataset.telon === undefined) return;
  abierto = true;
  const telon = document.querySelector<HTMLElement>('.telon');
  if (!telon || getComputedStyle(telon).display === 'none') { delete html.dataset.telon; avisar(); return; }
  // Con menos de esto sería un parpadeo
  if (!yaMismo) await new Promise((r) => setTimeout(r, MINIMO - performance.now()));
  html.dataset.telon = 'abre';
  avisar();
  const mover = (el: Element, a: Keyframe, duration: number, delay = 0) => {
    const { transform, opacity } = getComputedStyle(el);
    return el.animate([{ transform, opacity }, a], { duration, delay, easing: 'cubic-bezier(0.6, 0, 0.25, 1)', fill: 'both' });
  };
  const [izq, der] = telon.querySelectorAll('.puerta'), t = yaMismo ? 260 : 620;
  void mover(telon.querySelector('.mensaje')!, { opacity: 0 }, 180);
  for (const el of telon.querySelectorAll('.desliza, .sigue')) mover(el, { transform: 'none' }, t);
  // Con el rollo abierto del todo, el dibujo deja paso a la pantalla de verdad
  mover(izq, { transform: 'translateX(-101%)' }, 620, t * 0.72);
  mover(telon.querySelector('.rollo')!, { transform: 'scale(1.25)', opacity: 0 }, 420, t * 0.86);
  await mover(der, { transform: 'translateX(101%)' }, 620, t * 0.72).finished;
  telon.remove();
  delete html.dataset.telon;
}

if (html.dataset.telon !== undefined) {
  const fin = new AbortController(), opciones = { signal: fin.signal, passive: false }, saltar = () => { fin.abort(); void abrirTelon(true); };
  addEventListener('keydown', saltar, opciones);
  const telon = document.querySelector('.telon');
  telon?.addEventListener('pointerdown', saltar, opciones);
  telon?.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  setTimeout(() => void abrirTelon(), Math.max(0, TOPE - performance.now()));
}
