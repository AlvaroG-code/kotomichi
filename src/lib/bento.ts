/** Las muestras del bento de la portada. Usan lo mismo que la web de verdad: las voces, los trazos y las cuentas del repaso. */
import { distancia, responder, type Medida } from './memoria';
import { sonar } from './sonido';
import { quieto, tablero } from './trazo';
import { alEntrar } from './viaje';
import { callar, decir } from './voz';
import './voz-boton';

const cuando = (n: number) => (n === 1 ? 'mañana' : n < 60 ? `dentro de ${n} días` : `dentro de unos ${Math.round(n / 30)} meses`);

alEntrar('[data-bento]', (el, vida) => {
  const $ = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!, o = { signal: vida };

  // Escena: cada una dice su frase. Otro toque la corta
  const figuras = [...el.querySelectorAll<HTMLElement>('[data-dialogo] [data-dice]')], escuchar = $('[data-escuchar]');
  let turno = 0;
  const fin = () => { figuras.forEach((f) => f.classList.remove('dice')); escuchar.textContent = 'Escuchar la escena'; };
  escuchar.addEventListener('click', async () => {
    const mio = ++turno; if (escuchar.textContent === 'Parar') { callar(); fin(); return; }
    escuchar.textContent = 'Parar';
    for (const f of figuras) {
      const bien = await decir(f.dataset.dice!, { empieza: () => f.classList.add('dice') });
      f.classList.remove('dice'); if (mio !== turno) return; if (!bien) break;
    }
    fin();
  }, o);

  // Kana: espera con el primer punto puesto
  const svg = $<SVGSVGElement>('[data-tablero]'), nota = $('[data-nota-kana]'), t = tablero(svg, ({ hecho, de, mal }) => {
    nota.textContent = mal ? 'Casi. Empieza en el punto rojo.' : hecho === de ? 'Muy bien. Ya sabes escribir あ, que suena «a».' : hecho ? `Trazo ${hecho} de ${de}.` : `Te toca. Son ${de} trazos.`;
  }), lineas = JSON.parse(svg.dataset.lineas!) as string[];
  t.poner(lineas, false); t.probar(); nota.textContent = ''; $('[data-ver]').addEventListener('click', () => { nota.textContent = ''; void t.ver(); }, o);

  // Ficha
  const naipe = $('.naipe'), girar = $('[data-voltear]');
  const voltear = () => { const v = naipe.classList.toggle('vuelta'); girar.setAttribute('aria-pressed', String(v)); girar.textContent = v ? 'Ver la palabra' : 'Ver el significado'; $('[data-dorso]').setAttribute('aria-hidden', String(!v)); sonar('nota', v ? 2 : 0); };
  girar.addEventListener('click', voltear, o); naipe.addEventListener('click', voltear, o);

  // Gramática
  const piezas = [...el.querySelectorAll<HTMLElement>('[data-que]')];
  piezas.forEach((p, i) => p.addEventListener('click', () => { piezas.forEach((x) => x.setAttribute('aria-pressed', String(x === p))); $('[data-nota-pieza]').textContent = p.dataset.que!; sonar('nota', i); }, o));

  // Repaso: cada respuesta salta al día en que volvería a tocar
  const linea = $('.linea'), dice = $('[data-nota-repaso]');
  let m: Medida = { estado: 0, dias_acierto: 0, fallos: 0, memoria: 0, proxima: null }, dia = '2027-01-01', van = 0;
  for (const b of el.querySelectorAll<HTMLElement>('[data-responde]')) b.addEventListener('click', () => {
    const bien = b.dataset.responde === 'si';
    m = responder(m, { dia, bien, modo: (['ja', 'oido', 'es'] as const)[van++ % 3] });
    const n = distancia(dia, m.proxima!); dia = m.proxima!;
    linea.style.setProperty('--v', String(Math.min(1, Math.log(n) / Math.log(180))));
    dice.textContent = bien ? `Bien. Vuelve ${cuando(n)}.` : `No pasa nada. Vuelve ${cuando(n)}.`; sonar('nota', bien ? 4 : 0);
  }, o);

  // La tapa se abre al ver la caja. Con menos movimiento, ya está abierta
  const mesa = $('.mesa');
  if (quieto() || matchMedia('(max-width: 52rem)').matches || mesa.getBoundingClientRect().top < innerHeight * 0.4) return;
  mesa.classList.add('tapada');
  const ojo = new IntersectionObserver((v) => {
    if (!v.some((x) => x.isIntersecting)) return;
    ojo.disconnect(); mesa.classList.replace('tapada', 'abre'); sonar('nota', 3);
    mesa.addEventListener('animationend', (e) => { if (e.animationName.startsWith('destapar')) mesa.classList.remove('abre'); }, o);
  }, { rootMargin: '0px 0px -38% 0px' });
  ojo.observe(mesa); vida.addEventListener('abort', () => ojo.disconnect());
  // Quien llega con el teclado no se encuentra la tapa puesta
  mesa.addEventListener('focusin', () => { ojo.disconnect(); mesa.classList.remove('tapada', 'abre'); }, o);
});
