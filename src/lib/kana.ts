/** Pestaña de kana: estados reales, trazos y una práctica corta. */
import { KANA } from '../data/curso/kana';
import type { Ejercicio } from '../data/curso/tipos';
import { practicar } from './practica';
import { anotar, bajar, estadoDe, lecciones, subir } from './progreso';
import { sonar } from './sonido';
import { quieto, tablero } from './trazo';
import { alEntrar } from './viaje';
import { archivoKana, callar, decirSolo } from './voz';
import './voz-boton';

const barajar = <T>(l: readonly T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Diez preguntas: primero lo que está en curso. Las opciones salen de caracteres parecidos o de la misma fila. */
export function preguntas(entran: string[], kata: boolean): Ejercicio[] {
  const cara = (k: (typeof KANA)[number]) => (kata ? k.kata : k.hira), elegidos = barajar(entran).slice(0, 8).map((h) => KANA.find((k) => k.hira === h)!);
  // Leerlo, buscarlo y reconocerlo de oído: hacen falta los tres para dominarlo
  const unas = elegidos.map((k, i): Ejercicio => {
    // を y お suenan igual: no pueden competir en la misma pregunta
    const otros = barajar(KANA.filter((o) => o.lee !== k.lee && o.hira !== 'を')).slice(0, 3), mide = [`${cara(k)}`], porque = kata ? `${cara(k)} es «${k.lee}», igual que ${k.hira}.` : k.truco;
    if (i % 3 === 2) return { t: 'oir', ja: cara(k), opciones: [k, ...otros].map(cara), porque, mide };
    return i % 3 ? { t: 'elegir', pide: `¿Cuál es «${k.lee}»?`, opciones: [k, ...otros].map(cara), porque, mide, modo: 'es' } : { t: 'elegir', pide: '¿Cómo se lee?', ja: cara(k), opciones: [k, ...otros].map((o) => o.lee), porque, mide };
  });
  const cinco = elegidos.filter((k, i) => elegidos.findIndex((o) => o.lee === k.lee) === i).slice(0, 5);
  return cinco.length > 2 ? [{ t: 'parejas', pide: 'Une cada kana con su sonido', pares: cinco.map((k): [string, string] => [cara(k), k.lee]), porque: 'Todos repasados.', mide: cinco.map(cara) }, ...unas] : unas;
}

alEntrar('[data-kana-real]', (el, vida) => {
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, fichas = [...el.querySelectorAll<HTMLButtonElement>('.ficha')], tabla = $('.tabla');
  const trazos = JSON.parse(el.dataset.trazos!) as Record<string, string[]>, DICE = ['Todavía no lo has acertado.', 'Lo estás aprendiendo.', 'Casi lo dominas.', 'Ya lo dominas.'];
  let kata = false, elegida = fichas[0], ejercicio: ReturnType<typeof practicar> | undefined;
  const tab = tablero(el.querySelector<SVGSVGElement>('[data-tablero]')!, ({ hecho, de, mal }) => { $('[data-dice]').textContent = mal ? 'Casi. Empieza en el punto y sigue la forma gris.' : hecho === de ? '¡Eso es!' : `Trazo ${hecho + 1} de ${de}. Empieza en el punto.`; if (hecho === de && !mal) sonar('sello'); });
  const cara = (f: HTMLElement) => (kata ? f.dataset.kata! : f.dataset.hira!);

  const colorear = () => {
    const estado = estadoDe('kana'), cuenta = [0, 0, 0, 0];
    for (const f of fichas) { const n = estado(cara(f)) ?? 0; cuenta[n]++; f.classList.remove('e0', 'e1', 'e2', 'e3'); f.classList.add(`e${n}`); f.dataset.nivel = String(n); }
    cuenta.forEach((n, i) => { $(`[data-n="${i}"]`).textContent = String(n); });
  };
  const elegir = (f: HTMLButtonElement, animado = true) => {
    elegida = f;
    for (const x of fichas) { x.classList.toggle('elegida', x === f); x.setAttribute('aria-pressed', String(x === f)); }
    const n = Number(f.dataset.nivel), ojo = $('.detalle [data-ojo]');
    $('.detalle [data-oye]').dataset.oye = archivoKana(cara(f)); $('[data-letra]').textContent = cara(f); $('.detalle [data-lee]').textContent = f.dataset.lee!;
    $('.detalle [data-truco]').textContent = kata ? `La pareja en katakana de ${f.dataset.hira}. Suena igual.` : f.dataset.truco!;
    ojo.hidden = kata || !f.dataset.ojo; ojo.innerHTML = f.dataset.ojo ?? '';
    $('[data-dice]').textContent = n || kata ? DICE[n] : `Lo verás en la lección ${f.dataset.leccion}.`;
    tab.poner(trazos[cara(f)], animado);
  };
  const ver = (vista: string) => { for (const v of el.querySelectorAll<HTMLElement>('[data-vista]')) v.hidden = v.dataset.vista !== vista; el.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' }); };
  const volver = () => { callar(); ejercicio = undefined; ver('tabla'); colorear(); elegir(elegida, false); };
  const practica = () => {
    const vistos = fichas.filter((f) => f.dataset.nivel !== '0').map((f) => f.dataset.hira!), hechas = lecciones(), dadas = fichas.filter((f) => hechas.get(f.dataset.leccion!)?.estado === 'hecha').map((f) => f.dataset.hira!);
    // Sin nada empezado, se prueba con la fila de la letra elegida
    const fila = Math.floor(KANA.findIndex((k) => k.hira === elegida.dataset.hira) / 5), entran = [...new Set([...vistos, ...(kata ? [] : dadas)])];
    const lista = preguntas(entran.length > 2 ? entran : KANA.slice(fila * 5, fila * 5 + 5).map((k) => k.hira), kata), seguir = $<HTMLButtonElement>('[data-seguir]');
    tab.parar(); ver('practica');
    const caja = $('[data-ejercicios]');
    ejercicio = practicar(caja, lista, {
      medir: (item, bien, modo) => anotar('kana', item, bien, modo), boton: (t, si) => { seguir.textContent = t; seguir.disabled = !si; },
      fin: ({ bien, de }) => {
        void subir().catch(() => {}); ejercicio = undefined; sonar('logro');
        caja.innerHTML = `<h2 tabindex="-1">${bien === de ? 'Todo a la primera' : 'Repaso terminado'}</h2><p class="pide">Has acertado ${bien} de ${de} a la primera.</p>`; caja.querySelector('h2')!.focus();
        seguir.textContent = 'Otra ronda'; seguir.disabled = false;
      },
    });
  };

  fichas.forEach((f) => f.addEventListener('click', () => { elegir(f); void decirSolo(archivoKana(cara(f))!); if (matchMedia('(max-width: 52rem)').matches) $('.detalle').scrollIntoView({ block: 'end', behavior: quieto() ? 'auto' : 'smooth' }); }));
  const isla = document.querySelector<HTMLElement>('[data-isla=tab-kana]')!, foto = isla.querySelector('img')!;
  el.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name !== 'silabario') return;
    kata = (e.target as HTMLInputElement).value === 'kata'; sonar('papel');
    tabla.style.setProperty('--onda', '38ms'); setTimeout(() => tabla.style.setProperty('--onda', '0ms'), 1300);
    tabla.classList.toggle('kata', kata); ejercicio = undefined; ver('tabla'); colorear(); elegir(elegida);
    // La isla de al lado cambia con la tabla, en 3D o en la fotografía
    isla.dataset.gesto = kata ? 'kata' : 'hira'; isla.dispatchEvent(new CustomEvent('gesto', { detail: isla.dataset.gesto }));
    foto.src = foto.src.replace(/tab-kana(-kata)?\./, `tab-kana${kata ? '-kata' : ''}.`); foto.alt = `Carácter ${kata ? 'ア' : 'あ'} en volumen`;
  });
  $('[data-otra]').addEventListener('click', () => { void tab.ver(); sonar('pincel'); });
  $('[data-practicar]').addEventListener('click', practica);
  $('[data-dejar]').addEventListener('click', volver);
  $('[data-seguir]').addEventListener('click', () => { if (ejercicio) ejercicio.seguir(); else practica(); });
  if (!quieto()) tabla.classList.add('saluda');
  colorear(); elegir(elegida, false);
  void bajar().then(() => { if (!vida.aborted && !ejercicio) { colorear(); elegir(elegida, false); } }).catch(() => {});
  vida.addEventListener('abort', () => tab.parar());
});
