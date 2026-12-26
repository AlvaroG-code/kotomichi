/** La página de repaso: enseña los cajones, pasa las tarjetas y al final guarda cada una en el suyo. */
import { SECCION1 } from '../data/curso/seccion1';
import { leerInvitado, type Repaso } from './invitado';
import { NIVELES } from './memoria';
import { sabidos } from './pintar';
import { practicar } from './practica';
import { anotar, bajar, hoy, kanaSabidos, lecciones, subir } from './progreso';
import { cajonDe, CAJONES, empezado, minutosDe, TANDA, tarjetas, tocan } from './repaso';
import { sonar } from './sonido';
import { quieto } from './trazo';
import { alEntrar } from './viaje';
import { callar } from './voz';
import './voz-boton';

const clave = (r: { tipo: string; item: string }) => `${r.tipo} ${r.item}`;
export const cuantas = (n: number, una: string, varias: string) => `${n} ${n === 1 ? una : varias}`;

alEntrar('[data-repaso]', (el, vida) => {
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, $$ = <T extends HTMLElement>(s: string) => [...el.querySelectorAll<T>(s)];
  const cajones = $$<HTMLButtonElement>('[data-cajon]'), caja = $('[data-ejercicios]'), tansu = $('[data-tansu]'), empezar = $<HTMLButtonElement>('[data-empezar]'), ir = $<HTMLAnchorElement>('[data-leccion-toca]'), seguir = $<HTMLButtonElement>('[data-seguir]');
  let ejercicio: ReturnType<typeof practicar> | undefined, reparto = 0;
  /** Cómo estaba cada cosa antes de la tanda, para contar qué ha cambiado. */
  let antes = new Map<string, Repaso>(), nota: { bien: number; de: number } | undefined;

  const mias = () => leerInvitado().items.filter(empezado), en = (n: number) => mias().filter((r) => cajonDe(r, hoy()) === n);
  const llenar = (n: number, lista: Repaso[]) => {
    // Asoman solo las cortas: las largas no cabrían enteras
    const c = cajones[n], chico = n > 0 && n < 4; c.querySelector('[data-cuantas]')!.textContent = String(lista.length);
    c.querySelector('[data-asoman]')!.replaceChildren(...lista.filter((r) => r.item.length < (chico ? 4 : 5)).slice(0, chico ? 2 : 4).map((r, i) => { const f = document.createElement('i'); f.lang = 'ja'; f.textContent = r.item; f.style.setProperty('--g', `${[-4, 3, -2, 5][i]}deg`); return f; }));
  };
  const cerrar = () => { for (const c of cajones) { c.setAttribute('aria-pressed', 'false'); c.classList.remove('abierto'); } };

  function pintar() {
    const lista = tocan(leerInvitado().items, hoy()), todas = mias(), van = Math.min(TANDA, lista.length), palabras = lista.filter((r) => r.tipo === 'palabra').length;
    CAJONES.forEach((_, n) => llenar(n, en(n)));
    cerrar(); if (lista.length) cajones[0].classList.add('abierto');
    $('#repaso').textContent = nota ? 'Repaso hecho' : 'Repaso';
    const partes = [...(palabras ? [cuantas(palabras, 'palabra', 'palabras')] : []), ...(lista.length > palabras ? [`${lista.length - palabras} kana`] : [])].join(' y ');
    const proxima = todas.map((r) => r.proxima!).filter((d) => d > hoy()).sort()[0], luego = cajones.findIndex((_, n) => n > 0 && en(n).length), cuando = proxima && `Lo siguiente está en el cajón «${CAJONES[luego].nombre}»: ${cuantas(en(luego).length, 'tarjeta', 'tarjetas')}.`;
    $('[data-dice]').textContent = [
      ...(nota ? [`Has acertado ${nota.bien} de ${nota.de} a la primera.`] : []),
      !todas.length ? 'Aquí volverá lo que aprendas, justo antes de que se te olvide. Haz tu primera lección y mañana tendrás algo que repasar.'
        : !lista.length ? `${nota ? 'Por hoy has terminado.' : 'Hoy no te toca repasar nada.'} ${cuando ?? ''}`
          : `${nota ? 'Todavía quedan' : lista.length === 1 ? 'Hoy toca' : 'Hoy tocan'} ${partes}. ${lista.length > TANDA ? `Van de ${TANDA} en ${TANDA}, unos` : 'Son unos'} ${cuantas(minutosDe(van), 'minuto', 'minutos')}.`.replace('Son unos 1 minuto', 'Es un minuto'),
    ].join(' ').trim();
    empezar.hidden = !lista.length; empezar.textContent = nota ? cuantas(van, 'tarjeta más', 'tarjetas más') : 'Empezar';
    const hechas = lecciones(), l = SECCION1.find((x) => hechas.get(x.id)?.estado !== 'hecha');
    ir.hidden = lista.length > 0 || !l; if (l) { ir.setAttribute('href', ir.getAttribute('href')!.replace(/\d+-\d+/, l.id.replace('.', '-'))); ir.textContent = `Ir a la lección ${l.id}`; }
    $('[data-dentro]').textContent = todas.length ? 'Toca un cajón para ver lo que hay dentro.' : '';
  }

  /** Lo que ha subido o bajado de estado. */
  function cambios() {
    const lista = mias().flatMap((r) => { const a = antes.get(clave(r)); return a && a.estado !== r.estado ? [{ r, sube: r.estado > a.estado }] : []; }).sort((a, b) => Number(b.sube) - Number(a.sube)), ul = $('[data-cambios]');
    ul.hidden = !lista.length;
    ul.replaceChildren(...lista.slice(0, 6).map(({ r, sube }) => {
      const li = document.createElement('li'), ja = document.createElement('span'); ja.lang = 'ja'; ja.textContent = r.item; li.classList.toggle('sube', sube);
      li.append(ja, `${sube ? 'sube a' : 'vuelve a'} «${NIVELES[r.estado]}»`); return li;
    }));
  }

  /** Cada tarjeta sale del cajón de hoy y entra en el que le toca. */
  async function repartir(hechas: Repaso[]) {
    const mio = ++reparto, quedan = new Map(CAJONES.map((_, n) => [n, en(n).filter((r) => !hechas.some((h) => clave(h) === clave(r)))]));
    quedan.forEach((l, n) => llenar(n, l)); cajones[0].classList.add('abierto');
    llenar(0, [...hechas, ...quedan.get(0)!]);
    const de = tansu.getBoundingClientRect(), centro = (c: HTMLElement) => { const r = c.getBoundingClientRect(); return `${r.left - de.left + r.width / 2}px ${r.top - de.top + r.height / 2}px`; }, sale = centro(cajones[0]);
    const vuelos = hechas.map(async (r, i) => {
      const n = cajonDe(r, hoy()), f = document.createElement('span'); f.className = 'vuela'; f.lang = 'ja'; f.textContent = r.item; f.setAttribute('aria-hidden', 'true');
      await new Promise((s) => setTimeout(s, 350 + i * 130)); if (mio !== reparto || vida.aborted) return;
      tansu.append(f); sonar('papel');
      const [x, y] = centro(cajones[n]).split(' '), [x0, y0] = sale.split(' ');
      await f.animate([{ transform: `translate(${x0}, ${y0}) translate(-50%, -50%) scale(0.6)`, opacity: 0 }, { transform: `translate(${x0}, ${y0}) translate(-50%, -140%) scale(1.15)`, opacity: 1, offset: 0.35 }, { transform: `translate(${x}, ${y}) translate(-50%, -50%) scale(0.7)`, opacity: 1 }], { duration: 760, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' }).finished.catch(() => {});
      f.remove(); if (mio !== reparto || vida.aborted) return;
      quedan.get(n)!.push(r); llenar(n, quedan.get(n)!);
      cajones[0].querySelector('[data-cuantas]')!.textContent = String(hechas.length - 1 - i + quedan.get(0)!.length);
      const c = cajones[n]; c.classList.remove('recibe'); void c.offsetWidth; c.classList.add('recibe');
    });
    await Promise.all(vuelos);
    if (mio !== reparto || vida.aborted) return;
    CAJONES.forEach((_, n) => llenar(n, en(n))); if (!en(0).length) cajones[0].classList.remove('abierto');
  }

  const fase = (practica: boolean) => { $('.cajones').hidden = practica; $('[data-tanda]').hidden = !practica; el.dataset.fase = practica ? 'tarjetas' : 'cajones'; scrollTo({ top: 0 }); };
  const acabar = (r?: { bien: number; de: number }) => {
    const hechas = ejercicio ? mias().filter((x) => antes.has(clave(x)) && x.ultimo === hoy() && x.proxima! > hoy()) : [];
    ejercicio = undefined; nota = r; callar(); void subir().catch(() => {});
    pintar(); cambios(); fase(false); $('#repaso').focus({ preventScroll: true });
    if (!r) return;
    sonar('logro'); if (!quieto()) void repartir(hechas);
  };
  function comenzar() {
    const lista = tocan(leerInvitado().items, hoy()).slice(0, TANDA), saben = kanaSabidos(); if (!lista.length) return;
    reparto++; tansu.querySelectorAll('.vuela').forEach((f) => f.remove());
    antes = new Map(lista.map((r) => [clave(r), r])); const tipo = new Map(lista.map((r) => [r.item, r.tipo])); fase(true); sonar('papel');
    ejercicio = practicar(caja, tarjetas(lista, saben), {
      medir: (item, bien, modo) => anotar(tipo.get(item)!, item, bien, modo),
      boton: (t, si) => { seguir.textContent = t; seguir.disabled = !si; },
      pinta: () => sabidos(caja, saben),
      avance: (n, de) => { $('[data-avance]').style.setProperty('--parte', String(n / de)); $('[data-van]').textContent = `${n} de ${de}`; },
      fin: acabar,
    });
    sabidos(caja, saben);
    pasar = () => { ejercicio?.seguir(); if (ejercicio) sabidos(caja, saben); };
  }
  let pasar = () => {};

  empezar.addEventListener('click', comenzar);
  seguir.addEventListener('click', () => pasar());
  $('[data-dejar]').addEventListener('click', () => acabar());
  // Al tocar una palabra vuelve su lectura, como en las lecciones
  caja.addEventListener('click', (e) => { const f = (e.target as Element).closest('.fr'); if (f && !f.closest('button')) f.classList.toggle('abierta'); });
  cajones.forEach((c, n) => c.addEventListener('click', () => {
    const abre = c.getAttribute('aria-pressed') !== 'true', lista = en(n); cerrar(); c.setAttribute('aria-pressed', String(abre)); sonar('papel');
    const dice = $('[data-dentro]'); if (!abre) { dice.textContent = 'Toca un cajón para ver lo que hay dentro.'; return; }
    const ja = document.createElement('span'); ja.lang = 'ja'; ja.textContent = lista.slice(0, 12).map((r) => r.item).join('、');
    dice.replaceChildren(`${CAJONES[n].nombre}: `, ...(lista.length ? [ja, lista.length > 12 ? ` y ${lista.length - 12} más.` : ''] : ['este cajón está vacío.']));
  }));
  pintar();
  void bajar().then(() => { if (!vida.aborted && !ejercicio && !nota) pintar(); }).catch(() => {});
  vida.addEventListener('abort', () => { reparto++; if (ejercicio) void subir().catch(() => {}); });
});
