/**
 * Marca el ritmo de «Las palabras crecen contigo» y de las viñetas: qué sílaba suena y cuándo.
 * Funciona igual con 3D o con imágenes. Con menos movimiento no se activa y todo queda quieto y visible.
 */
import { sonar } from '../lib/sonido';
import { cuandoSeAcerque } from './mundo/arranque';

const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animaciones === 'no';

/** Avisa una vez, cuando se ve bastante. */
function alVer(el: Element, parte: number, f: () => void) {
  const o = new IntersectionObserver((v) => { if (v.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { threshold: parte });
  o.observe(el);
}

function palabras(seccion: HTMLElement) {
  const muestra = seccion.querySelector<HTMLElement>('.muestra')!, letras = seccion.querySelector<HTMLElement>('[data-figura]')!;
  const pasos = [...muestra.querySelectorAll<HTMLInputElement>('input')];
  const poner = () => { letras.dataset.paso = String(Math.max(0, pasos.findIndex((p) => p.checked))); };
  poner();
  muestra.addEventListener('change', () => { poner(); sonar('nota', Number(letras.dataset.paso) * 2); });
  if (quieto()) return;
  seccion.classList.add('anima', 'espera');
  alVer(muestra, 0.45, () => { seccion.classList.remove('espera'); letras.dataset.dentro = ''; muestra.classList.add('sola'); });
  // Avanza sola hasta que la persona elige un paso. Se detiene fuera de la vista o con el ratón encima.
  new IntersectionObserver(([e]) => muestra.classList.toggle('fuera', !e.isIntersecting), { threshold: 0.3 }).observe(muestra);
  muestra.addEventListener('animationend', (e) => {
    if (e.animationName !== 'llenar' || !muestra.classList.contains('sola')) return;
    pasos[(pasos.findIndex((p) => p.checked) + 1) % pasos.length].checked = true;
    poner();
  });
  const parar = () => muestra.classList.remove('sola');
  muestra.addEventListener('change', parar);
  for (const l of muestra.querySelectorAll('label')) l.addEventListener('click', parar);
}

function vinetas(marco: HTMLElement) {
  if (quieto()) return;
  const voces = [...marco.querySelectorAll<HTMLElement>('[data-voz]')], vistas = new Set<HTMLElement>();
  marco.classList.add('anima');
  for (const v of marco.querySelectorAll<HTMLElement>('article')) {
    v.classList.add('espera');
    const marca = document.createElement('i');
    marca.style.cssText = `position:absolute;left:0;width:1px;height:2px;top:${((v.offsetTop + v.offsetHeight * 0.3) / marco.offsetHeight) * 100}%`;
    marco.append(marca);
    alVer(marca, 0, () => {
      marca.remove();
      v.classList.remove('espera'); setTimeout(() => v.querySelectorAll<HTMLElement>('[data-figura]').forEach((f) => { f.dataset.dentro = ''; }), 380); });
  }
  const ojo = new IntersectionObserver((e) => { for (const x of e) vistas[x.isIntersecting ? 'add' : 'delete'](x.target as HTMLElement); }, { threshold: 0.6 });
  voces.forEach((v) => ojo.observe(v));

  let turno = 0, siguiente = 0;
  const callar = (v: HTMLElement) => { v.classList.remove('habla'); v.querySelectorAll('.suena').forEach((s) => s.classList.remove('suena')); };
  async function decir(v: HTMLElement) {
    const mio = ++turno, partes = [...v.querySelectorAll<HTMLElement>('[data-m]')], figura = v.querySelector<HTMLElement>('[data-figura]')!, bola = v.querySelector<SVGElement>('.voz');
    voces.forEach(callar);
    v.classList.add('habla');
    for (const [i, p] of partes.entries()) {
      const larga = p.dataset.m === 'larga', final = p.dataset.m === 'final', alta = p.dataset.alta === 'si';
      p.classList.add('suena');
      if (bola) bola.style.transform = `translate(${p.dataset.x}px, ${p.dataset.y}px)`;
      figura.dispatchEvent(new CustomEvent('mora', { detail: { i, n: partes.length, larga, final, alta } }));
      if (!figura.classList.contains('lista')) figura.querySelector('img')?.animate(p.dataset.alta ? [{ translate: '0 0' }, { translate: `0 ${alta ? -11 : 3}%` }, { translate: '0 0' }] : [{ translate: '0 0', scale: '1 1' }, { translate: '0 -7%', scale: '0.98 1.03' }, { translate: '0 0', scale: '1.03 0.96' }, { translate: '0 0', scale: '1 1' }], { duration: 330, easing: 'ease-out' });
      await espera(Number(v.dataset.voz) * (larga ? 1.7 : final ? 2 : 1));
      if (mio !== turno) return false;
      p.classList.remove('suena');
    }
    v.classList.remove('habla');
    return true;
  }
  // Hablan por turnos, solo si se ven. Al pasar el ratón por una figura, le toca a ella.
  (async () => {
    await espera(900);
    for (;;) {
      const v = voces[siguiente];
      if (!document.hidden && vistas.has(v) && v.querySelector('[data-dentro]')) {
        const entera = await decir(v);
        await espera(entera ? 650 : 2600);
        if (entera) siguiente = (siguiente + 1) % voces.length;
      } else { siguiente = (siguiente + 1) % voces.length; await espera(siguiente ? 60 : 500); }
    }
  })();
  for (const [i, v] of voces.entries()) {
    const ya = () => { if (!v.classList.contains('habla')) { siguiente = (i + 1) % voces.length; void decir(v); } };
    v.addEventListener('pointerenter', ya);
    v.addEventListener('click', ya);
  }
}

const marco = document.querySelector<HTMLElement>('[data-vitrina]');
if (marco) {
  palabras(marco.querySelector<HTMLElement>('.palabras')!);
  vinetas(marco.querySelector<HTMLElement>('.vinetas')!);
  if (!quieto()) cuandoSeAcerque(marco, async (canvas, imagenes) => { const { montarVitrina } = await import('./mundo/vitrina'); await montarVitrina(marco, canvas, imagenes); });
}
