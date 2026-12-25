/** Inicio: une el HTML con la habitación en 3D. Al señalar una tarea o una nota, su objeto reacciona. */
import { sonar } from '../lib/sonido';
import { alEntrar, horaDe } from '../lib/viaje';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animaciones === 'no';
/** El cielo y el saludo dependen de la hora. Al cargar lo hace un guion de la página, antes de pintar; al llegar desde otra, aquí. */
function ponerMomento(hoy: HTMLElement) {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, horas = JSON.parse(hoy.dataset.horas!) as [number, string][];
  const m = horas.reduce((v, [desde, momento]) => (h >= desde ? momento : v), 'noche'), v = m === 'noche' ? ((h + 4) % 24) / 9 : (h - 5) / 15;
  hoy.dataset.momento = m;
  hoy.style.setProperty('--sol-x', `${40 + v * 50}%`); hoy.style.setProperty('--sol-y', `${46 - Math.sin(v * Math.PI) * 14}%`);
  hoy.dataset.hora = horaDe(m);
}

alEntrar('.hoy', (hoy, vida) => {
  ponerMomento(hoy);
  const isla = hoy.querySelector<HTMLElement>('[data-isla]')!;
  const piezas = [...hoy.querySelectorAll<HTMLElement>('[data-gesto]')];

  const avisar = (gesto: string) => isla.dispatchEvent(new CustomEvent('gesto', { detail: gesto }));
  function senalar(p?: HTMLElement) {
    for (const q of piezas) {
      q.classList.toggle('late', q === p);
      hoy.querySelector(`[data-hilo=${q.dataset.gesto}]`)?.classList.toggle('late', q === p);
    }
    if (p) avisar(p.dataset.gesto!);
  }
  for (const p of piezas) {
    p.addEventListener('pointerenter', () => senalar(p));
    p.addEventListener('focus', () => senalar(p));
    p.addEventListener('pointerleave', () => senalar());
    p.addEventListener('blur', () => senalar());
  }

  // Al completar la meta, el daruma gana su segundo ojo
  const meta = hoy.querySelector<HTMLButtonElement>('.meta button')!, minutos = meta.querySelector<HTMLElement>('[data-min]')!, pista = meta.querySelector<HTMLElement>('[data-pista]')!, barra = meta.querySelector<HTMLElement>('u')!;
  let cuenta = 0;
  meta.addEventListener('click', () => {
    const lista = meta.getAttribute('aria-pressed') !== 'true', total = Number(meta.dataset.total), hasta = lista ? total : Number(meta.dataset.llevas);
    meta.setAttribute('aria-pressed', String(lista));
    barra.style.setProperty('--v', String(hasta / total));
    pista.textContent = lista ? '¡Ya tiene los dos ojos!' : 'Toca para completarla';
    avisar(lista ? 'cumplida' : 'pendiente');
    sonar(lista ? 'logro' : 'bajar');
    clearInterval(cuenta);
    if (quieto()) { minutos.textContent = String(hasta); return; }
    cuenta = window.setInterval(() => { const n = Number(minutos.textContent); if (n === hasta) clearInterval(cuenta); else minutos.textContent = String(n + Math.sign(hasta - n)); }, 130);
  });

  // Presenta los objetos uno a uno hasta que alguien toque algo
  if (!quieto()) {
    let n = 0, encima = false, reloj = 0;
    const fin = new AbortController(), { signal } = fin;
    const parar = () => { clearTimeout(reloj); fin.abort(); };
    vida.addEventListener('abort', parar);
    for (const p of piezas) { p.addEventListener('pointerenter', () => { encima = true; }, { signal }); p.addEventListener('pointerleave', () => { encima = false; }, { signal }); }
    for (const t of ['pointerdown', 'keydown'] as const) hoy.addEventListener(t, parar, { signal });
    const orden = ['repaso', 'leccion', 'palabra', 'racha', 'meta'].map((g) => piezas.find((p) => p.dataset.gesto === g)!);
    const vuelta = () => {
      if (!encima && !document.hidden) { senalar(n % 6 === 5 ? undefined : orden[n % 6]); n++; }
      reloj = window.setTimeout(vuelta, 2300);
    };
    reloj = window.setTimeout(vuelta, 3200);
  }
});
