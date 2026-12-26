/** Pestaña de vocabulario: enseña las palabras vistas, con su estado de verdad. */
import { leerInvitado, type Repaso } from './invitado';
import { distancia, falta, NIVELES } from './memoria';
import { sabidos } from './pintar';
import { bajar, hoy, kanaSabidos, lecciones } from './progreso';
import { tocan } from './repaso';
import { activo, sonar } from './sonido';
import { quieto } from './trazo';
import { alEntrar } from './viaje';
import { decir } from './voz';
import './voz-boton';

const VACIA: Omit<Repaso, 'item'> = { tipo: 'palabra', estado: 0, dias_acierto: 0, fallos: 0, memoria: 0, proxima: null };
const dentroDe = (dias: number) => (dias <= 0 ? 'hoy' : dias === 1 ? 'mañana' : `dentro de ${dias} días`);

alEntrar('[data-vocabulario]', (el, vida) => {
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, filas = [...el.querySelectorAll<HTMLLabelElement>('[data-palabra]')], izq = $('[data-izq]');
  let elegida = '', habla = 0, van = 0;
  const estados = () => new Map(leerInvitado().items.filter((r) => r.tipo === 'palabra').map((r) => [r.item, r]));

  /** Dice la palabra mientras la bola sube y baja con la voz. */
  async function hablar() {
    const mia = ++habla, b = izq.querySelector<HTMLElement>('[data-voces]')!, voces = b.dataset.voces!.split(' '), dibujo = izq.querySelector<SVGElement>('figure svg'), bola = dibujo?.querySelector<SVGElement>('.voz'), cara = izq.querySelector('.cara')!;
    b.classList.add('suena');
    const fin = () => { if (mia === habla) { b.classList.remove('suena'); cara.classList.remove('habla'); } };
    let acaba = () => {};
    const seg = await new Promise<number>((r) => { acaba = () => r(0); void decir(voces[van++ % voces.length], { empieza: r }).then(() => { acaba(); fin(); }); });
    if (!seg || !bola || mia !== habla || quieto()) return;
    cara.classList.add('habla');
    const letras = [...dibujo!.querySelectorAll<SVGElement>('[data-m]')], paso = (seg * 1000 - 300) / letras.length;
    for (const m of letras) { if (mia !== habla || vida.aborted) break; m.classList.add('suena'); bola.style.transform = `translate(${m.dataset.x}px, ${m.dataset.y}px)`; await new Promise((r) => setTimeout(r, paso)); m.classList.remove('suena'); }
  }
  const lado = (dorso: boolean) => {
    const g = izq.querySelector<HTMLButtonElement>('.girar')!; izq.querySelector('.naipe')!.classList.toggle('vuelta', dorso); g.setAttribute('aria-pressed', String(dorso)); g.textContent = dorso ? 'Ver la palabra' : 'Ver el significado';
    // La cara que no se ve no se puede tocar ni leer
    izq.querySelectorAll<HTMLElement>('.cara').forEach((c, i) => { c.inert = (i === 1) !== dorso; });
  };
  function datos() {
    const r = estados().get(elegida) ?? { ...VACIA, item: elegida }, dias = r.proxima ? distancia(hoy(), r.proxima) : 0;
    izq.querySelector('[data-estado]')!.textContent = `${NIVELES[r.estado]}.`; izq.querySelector('[data-falta]')!.textContent = falta(r);
    izq.querySelector('[data-proxima]')!.textContent = r.estado || r.fallos ? `Te toca repasarla ${dentroDe(dias)}.` : '';
  }
  function elegir(ja: string, suena = false) {
    const t = [...el.querySelectorAll<HTMLTemplateElement>('[data-ficha]')].find((x) => x.dataset.ficha === ja); if (!t) return;
    habla++; elegida = ja; izq.replaceChildren(t.content.cloneNode(true)); sabidos(izq, kanaSabidos()); lado(false); datos();
    filas.find((f) => f.dataset.palabra === ja)!.querySelector('input')!.checked = true;
    if (!suena) return;
    izq.querySelector('.naipe')!.classList.add('llega'); if (activo()) void hablar();
  }

  function pintar() {
    const mias = estados(), hechas = lecciones(), cuenta = [0, 0, 0, 0], filtro = el.querySelector<HTMLInputElement>('[name=filtro]:checked')!.value;
    let hay = 0;
    for (const f of filas) {
      const r = mias.get(f.dataset.palabra!), vista = !!r || hechas.get(f.dataset.leccion!)?.estado === 'hecha', n = r?.estado ?? 0;
      if (vista) { hay++; cuenta[n]++; }
      f.hidden = !vista || (filtro !== '' && Number(filtro) !== n);
      f.querySelector('[data-nivel]')!.textContent = NIVELES[n]; f.querySelectorAll('.medidor i').forEach((i, k) => i.classList.toggle('lleno', n > k));
    }
    $('[data-cuenta=""]').textContent = String(hay); cuenta.forEach((n, i) => { $(`[data-cuenta="${i}"]`).textContent = String(n); $(`[data-de="${i}"]`).hidden = !n && filtro !== String(i); });
    $('[data-nada]').hidden = hay > 0; $('[data-todo]').hidden = !hay;
    const toca = tocan(leerInvitado().items, hoy()).length; $('[data-toca]').hidden = !toca; $('[data-toca-dice]').textContent = `Hoy ${toca === 1 ? 'te toca 1 tarjeta' : `te tocan ${toca} tarjetas`}, entre palabras y kana`;
    const visibles = filas.filter((f) => !f.hidden).map((f) => f.dataset.palabra!), pedida = decodeURIComponent(location.hash.slice(1));
    if (!elegida && visibles.includes(pedida)) { elegir(pedida); filas.find((f) => f.dataset.palabra === pedida)!.scrollIntoView({ block: 'nearest' }); }
    else if (visibles.length && !visibles.includes(elegida)) elegir(visibles[0]); else if (elegida) datos();
  }

  el.addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.name === 'filtro') { pintar(); sonar('papel'); return; }
    elegir(i.value, true); if (!activo()) sonar('papel');
    if (matchMedia('(max-width: 52rem)').matches) izq.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' });
  });
  izq.addEventListener('click', (e) => {
    const t = e.target as Element; if (t.closest('[data-voces]')) { void hablar(); return; }
    if (t.closest('.girar') || (t.closest('.naipe') && !t.closest('button'))) { lado(!izq.querySelector('.naipe')!.classList.contains('vuelta')); sonar('papel'); }
  });
  pintar();
  void bajar().then(() => { if (!vida.aborted) pintar(); }).catch(() => {});
});
