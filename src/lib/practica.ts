/** Los ejercicios. Cada fallo explica el porqué, y lo fallado vuelve a salir al final. */
import { NOMBRES, type Ejercicio } from '../data/curso/tipos';
import type { Modo } from './memoria';
import { acierta, golpes, piezas } from './japones';
import { botonVoz, pintar, pintarJa, pintarMezcla } from './pintar';
import { sonar } from './sonido';
import { quieto } from './trazo';
import { archivoVoz, callar, decirSolo, quienContesta, vozEjercicio, vozTexto } from './voz';

export interface Resultado { bien: number; de: number }
interface Opciones {
  medir: (item: string, bien: boolean, modo: Modo) => void;
  /** Cambia el botón de abajo: su texto y si se puede pulsar. */
  boton: (texto: string, activo: boolean) => void;
  avance?: (hechos: number, de: number) => void;
  fin: (r: Resultado) => void;
  /** Se llama cuando aparece texto nuevo a mitad de un ejercicio. */
  pinta?: () => void;
}
const barajar = <T>(l: readonly T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const crear = <K extends keyof HTMLElementTagNameMap>(t: K, clase = '', html = '') => { const e = document.createElement(t); if (clase) e.className = clase; e.innerHTML = html; return e; };
const TITULOS = { elegir: 'Elige', parejas: 'Une las parejas', ordenar: 'Ordena la frase', completar: 'Completa la frase', escribir: 'Escríbelo', armar: 'Forma la palabra', charla: 'Conversación', oir: '¿Qué oyes?' };

export function practicar(caja: HTMLElement, lista: Ejercicio[], o: Opciones) {
  const cola = lista.map((e) => ({ e, otra: false })), total = lista.length;
  let hechos = 0, bien = 0, cerrado = false, leido = false, comprobar: (() => void) | undefined;

  function cerrar(acierto: boolean, medido?: Map<string, boolean>) {
    if (cerrado) return;
    cerrado = true; comprobar = undefined;
    const { e, otra } = cola[0];
    if (!otra) { hechos++; if (acierto) bien++; }
    const items = medido ?? new Map((e.mide ?? []).map((m) => [m, acierto]));
    // De oído solo cuenta si no se ha leído. Recordar desde el español es escribirlo o formarlo, no reconocerlo entre varias
    const modo: Modo = e.modo ?? (e.t === 'oir' && !leido ? 'oido' : e.t === 'escribir' || e.t === 'armar' ? 'es' : 'ja');
    for (const [m, si] of items) o.medir(m, si, modo);
    if (!acierto) cola.push({ e, otra: true });
    const nota = crear('div', `veredicto ${acierto ? 'bien' : 'mal'}`, `<b>${acierto ? 'Bien' : 'Casi'}</b><p>${pintarMezcla(e.porque)}${acierto ? '' : ' Volverá a salir al final.'}</p>`);
    nota.setAttribute('role', 'status'); caja.append(nota);
    nota.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' });
    if (acierto) { sonar('nota', bien - 1); } else sonar('bajar');
    // Después se oye la respuesta buena, entera
    const dicho = vozEjercicio(e), sigue = cola[0]; if (dicho) setTimeout(() => { if (cerrado && cola[0] === sigue && caja.isConnected) void decirSolo(dicho); }, 420);
    o.avance?.(hechos, total); o.boton('Seguir', true);
  }

  function opciones(e: { t: string; opciones: string[] }, elegida: (t: string, b: HTMLButtonElement) => void) {
    // Si se pregunta por un carácter suelto, su lectura sería la respuesta
    const grupo = crear('div', 'opciones'), chivato = (e.t === 'elegir' || e.t === 'oir') && e.opciones.every((t) => [...t].length === 1);
    for (const t of barajar(e.opciones)) {
      const b = crear('button', 'tecla', chivato ? `<span lang="ja">${t}</span>` : pintar(t)); b.type = 'button'; b.dataset.valor = t;
      b.addEventListener('click', () => {
        if (cerrado) return;
        const si = t === e.opciones[0];
        for (const x of grupo.querySelectorAll('button')) { x.disabled = true; if (x.dataset.valor === e.opciones[0]) x.classList.add('bien'); }
        if (!si) b.classList.add('mal');
        elegida(t, b); cerrar(si);
      });
      grupo.append(b);
    }
    return grupo;
  }

  /** Poner fichas en su sitio: las palabras de una frase o los kana de una palabra. */
  function montar(e: { es: string; ja: string }, buena: string[], fichas: [string, string][], tambien?: string[]) {
    caja.append(crear('p', 'pide', e.es));
    const fila = crear('div', 'fila'), cajon = crear('div', 'opciones'); fila.setAttribute('aria-label', 'Tu respuesta'); fila.setAttribute('role', 'group');
    let orden = barajar(fichas); if (orden.map((f) => f[0]).join() === buena.join()) orden = [...orden.slice(1), orden[0]];
    // Si sobran fichas, no se sabe de antemano cuántas hay que poner
    const sobran = fichas.length > buena.length;
    const mover = (b: HTMLButtonElement) => {
      if (cerrado) return;
      const antes = b.getBoundingClientRect(); (b.parentElement === fila ? cajon : fila).append(b);
      if (!quieto()) { const r = b.getBoundingClientRect(); b.animate([{ translate: `${antes.left - r.left}px ${antes.top - r.top}px` }, { translate: '0 0' }], { duration: 230, easing: 'cubic-bezier(0.3,1.4,0.5,1)' }); }
      sonar('papel'); b.focus({ preventScroll: true });
      const lleno = sobran ? fila.children.length > 1 : !cajon.children.length; comprobar = lleno ? mirar : undefined; o.boton('Comprobar', lleno);
    };
    const mirar = () => {
      const puesto = [...fila.children].map((x) => (x as HTMLElement).dataset.valor).join(), si = puesto === buena.join() || puesto === tambien?.join();
      for (const b of caja.querySelectorAll<HTMLButtonElement>('.fila button, .opciones button')) b.disabled = true;
      fila.classList.add(si ? 'bien' : 'mal');
      if (!si) caja.append(crear('div', 'solucion', `Queda así: ${pintarJa(e.ja)}`));
      cerrar(si);
    };
    for (const [p, html] of orden) { const b = crear('button', 'tecla', html); b.type = 'button'; b.dataset.valor = p; b.addEventListener('click', () => mover(b)); cajon.append(b); }
    caja.append(fila, cajon); o.boton('Comprobar', false);
  }

  const tipos: { [K in Ejercicio['t']]: (e: Extract<Ejercicio, { t: K }>) => void } = {
    elegir(e) { caja.append(crear('p', 'pide', pintarMezcla(e.pide))); if (e.ja) caja.append(crear('div', `muestra${[...e.ja].length < 4 ? ' enorme' : ''}`, [...e.ja].length === 1 ? `<span lang="ja">${e.ja}</span>` : pintar(e.ja))); caja.append(opciones(e, () => {})); },
    oir(e) {
      const suena = vozEjercicio(e)!, zona = crear('div', 'oreja', botonVoz([suena], 'Escuchar otra vez')), leer = crear('button', 'leer', 'Ahora no puedo escuchar'); leer.type = 'button';
      // De un kana suelto se enseña cómo suena, no el kana: sería la respuesta
      const kana = [...e.ja].length === 1, ver = () => { leer.remove(); zona.append(crear('div', 'muestra', kana ? `«${golpes(e.ja)[0].ro}»` : pintarJa(e.ja))); o.pinta?.(); };
      leer.addEventListener('click', () => { leido = true; ver(); }); zona.append(leer);
      caja.append(crear('p', 'pide', kana ? 'Escucha y elige el kana' : 'Escucha y elige lo que significa'), zona, opciones(e, () => { if (leer.isConnected) ver(); }));
      void decirSolo(suena);
    },
    completar(e) {
      caja.append(crear('p', 'pide', e.es));
      const f = crear('div', 'muestra', pintarJa(e.ja).replace(/<ruby[^>]*>＿.*?<\/ruby>|＿/, '<span class="hueco">？</span>')); caja.append(f);
      caja.append(opciones(e, (t) => { const h = f.querySelector('.hueco')!; h.innerHTML = pintarJa(t); h.classList.add(t === e.opciones[0] ? 'bien' : 'mal'); }));
    },
    parejas(e) {
      caja.append(crear('p', 'pide', e.pide));
      const medido = new Map<string, boolean>(), mesa = crear('div', 'mesa'); let sel: HTMLButtonElement | undefined, faltan = e.pares.length;
      const ficha = (texto: string, i: number, lado: string) => {
        const corto = [...texto].length === 1 && lado === 'a', b = crear('button', `tecla ${lado}`, corto ? `<span lang="ja">${texto}</span>` : pintar(texto)); b.type = 'button'; b.dataset.i = String(i); b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          if (b.classList.contains('hecha')) return;
          if (!sel || sel.classList.contains(lado)) { sel?.classList.remove('elegida'); sel?.setAttribute('aria-pressed', 'false'); sel = sel === b ? undefined : b; sel?.classList.add('elegida'); sel?.setAttribute('aria-pressed', 'true'); return; }
          const uno = sel, a = e.pares[Number((lado === 'a' ? b : uno).dataset.i)][0]; sel = undefined; uno.classList.remove('elegida'); uno.setAttribute('aria-pressed', 'false');
          if (uno.dataset.i === b.dataset.i) {
            for (const x of [uno, b]) { x.classList.add('hecha'); x.setAttribute('aria-disabled', 'true'); }
            if (!medido.has(a)) medido.set(a, true);
            const dicho = vozTexto(a); if (dicho) void decirSolo(dicho); else sonar('nota', Number(b.dataset.i));
            if (!--faltan) cerrar([...medido.values()].every(Boolean), medido);
          } else {
            medido.set(a, false); sonar('despegar');
            for (const x of [uno, b]) { x.classList.remove('tiembla'); void x.offsetWidth; x.classList.add('tiembla'); }
          }
        });
        return b;
      };
      for (const [k, lado] of ['a', 'b'].entries()) { const col = crear('div', 'columna'); for (const i of barajar(e.pares.map((_, i) => i))) col.append(ficha(e.pares[i][k], i, lado)); mesa.append(col); }
      caja.append(mesa);
    },
    ordenar(e) { montar(e, piezas(e.ja), piezas(e.ja).map((p) => [p, pintarJa(p)]), e.tambien ? piezas(e.tambien) : undefined); },
    armar(e) {
      // Cada ficha es un golpe, y lleva la lectura que tiene dentro de la palabra
      const suyos = golpes(e.ja), ficha = (g: (typeof suyos)[number]): [string, string] => [g.t, `<span class="fr" lang="ja"><ruby${g.sabe ? ` data-k="${g.sabe}"` : ''}>${g.t}<rt aria-hidden="true">${g.ro}</rt></ruby></span>`];
      montar(e, suyos.map((g) => g.t), [...suyos, ...e.sobran.flatMap(golpes)].map(ficha));
    },
    charla(e) {
      caja.append(crear('p', 'pide', pintarMezcla(e.pide)));
      const hilo = crear('ol', 'hilo'), zona = crear('div', 'turno'); zona.tabIndex = -1; zona.setAttribute('role', 'group'); zona.setAttribute('aria-label', 'Tu respuesta'); caja.append(hilo, zona);
      let limpia = true;
      const turno = (n: number, mio?: string) => {
        const t = e.turnos[n]; zona.replaceChildren();
        // Primero se oye lo que has contestado tú y después lo que te dicen
        const suyo = t?.ja && archivoVoz(e.con, t.ja); void (async () => { if (mio && !await decirSolo(archivoVoz(quienContesta(mio, e.con), mio))) return; if (suyo && caja.isConnected) await decirSolo(suyo); })();
        if (!t) { zona.remove(); cerrar(limpia); return; }
        if (t.ja) hilo.append(crear('li', 'suyo', `<img src="/actores/${e.con}-habla.webp" alt="" width="640" height="640" /><div><b>${NOMBRES[e.con]}${botonVoz([archivoVoz(e.con, t.ja)], `Escuchar a ${NOMBRES[e.con]}`)}</b>${pintarJa(t.ja)}<span class="es" hidden>${t.es}</span></div>`));
        if (t.pasa) hilo.append(crear('li', 'pasa', t.pasa));
        const grupo = crear('div', 'opciones'), pista = crear('p', 'pista'); pista.setAttribute('role', 'status');
        for (const texto of barajar(t.opciones)) {
          const b = crear('button', 'tecla', pintar(texto)); b.type = 'button'; b.dataset.valor = texto;
          b.addEventListener('click', () => {
            if (texto !== t.opciones[0]) { limpia = false; b.disabled = true; b.classList.add('mal'); pista.innerHTML = pintarMezcla(t.pista); sonar('despegar'); (grupo.querySelector('button:not(:disabled)') as HTMLElement).focus({ preventScroll: true }); o.pinta?.(); return; }
            // La traducción sale después de contestar, para que haya que entenderlo antes
            for (const x of hilo.querySelectorAll<HTMLElement>('.es')) x.hidden = false;
            hilo.append(crear('li', 'mio', pintarJa(texto))); sonar('nota', n); turno(n + 1, texto);
          });
          grupo.append(b);
        }
        zona.append(grupo, pista); o.pinta?.();
        if (n) { zona.focus({ preventScroll: true }); zona.scrollIntoView({ block: 'end', behavior: quieto() ? 'auto' : 'smooth' }); }
      };
      turno(0);
    },
    escribir(e) {
      const campo = crear('input', 'escribe'), id = `escribe-${hechos}`; campo.type = 'text'; campo.id = id; campo.autocomplete = 'off'; campo.autocapitalize = 'none'; campo.spellcheck = false; campo.setAttribute('autocorrect', 'off');
      const l = crear('label', 'pide', e.es); l.htmlFor = id;
      caja.append(l, campo, crear('p', 'ayuda', 'Puedes escribirlo en hiragana o con letras: «sushi».'));
      const mirar = () => {
        const si = acierta(campo.value, e.ja); campo.disabled = true; campo.classList.add(si ? 'bien' : 'mal');
        caja.append(crear('div', 'solucion', pintarJa(e.ja))); cerrar(si);
      };
      const listo = () => { const hay = !!campo.value.trim(); comprobar = hay ? mirar : undefined; o.boton('Comprobar', hay); };
      campo.addEventListener('input', listo);
      campo.addEventListener('keydown', (k) => { if (k.key === 'Enter' && !k.isComposing && comprobar) { k.preventDefault(); comprobar(); } });
      o.boton('Comprobar', false);
      if (matchMedia('(pointer: fine)').matches) campo.focus({ preventScroll: true });
    },
  };

  function poner() {
    cerrado = false; leido = false; comprobar = undefined; callar();
    const { e, otra } = cola[0];
    const h = crear('h2', '', `${otra ? 'Otra vez: ' : e.antes ? 'De otro día: ' : ''}${TITULOS[e.t]}`); h.tabIndex = -1;
    caja.replaceChildren(h); caja.scrollTop = 0;
    o.boton('Seguir', false); o.avance?.(hechos, total);
    (tipos[e.t] as (e: Ejercicio) => void)(e);
    if (!caja.contains(document.activeElement)) h.focus({ preventScroll: true });
    if (!quieto()) caja.animate([{ translate: '2.5rem 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(0.2,0.9,0.3,1)' });
  }
  poner();
  return {
    /** El botón de abajo: comprueba, pasa al siguiente o termina. */
    seguir() { if (comprobar) comprobar(); else if (cerrado) { cola.shift(); if (cola.length) poner(); else o.fin({ bien, de: total }); } },
  };
}
