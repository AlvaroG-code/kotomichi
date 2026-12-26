/** El teatrillo de la lección: pasa las láminas, mueve a los personajes, lleva el vídeo y guarda el progreso. */
import type { Ejercicio, Quien } from '../data/curso/tipos';
import { golpes, piezas } from './japones';
import { practicar } from './practica';
import { anotar, avanzar, bajar, kanaSabidos, lecciones, subir } from './progreso';
import { sonar } from './sonido';
import { quieto, tablero } from './trazo';
import { alEntrar } from './viaje';
import { archivoKana, callar, decir as decirVoz, decirSolo } from './voz';
import './voz-boton';

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Esconde la lectura de los kana que ya se saben. Al tocar una frase se vuelve a ver. */
export function sabidos(el: HTMLElement, cuales: Set<string>) { for (const r of el.querySelectorAll<HTMLElement>('ruby[data-k]')) r.classList.toggle('sabida', cuales.has(r.dataset.k!)); }

interface Paso { entra?: () => void; sale?: () => void; /** Devuelve `true` si aún quedaba algo por ver en esta lámina. */ sigue?: () => boolean; vuelve?: () => boolean; boton?: string }

alEntrar('[data-leccion]', (el, vida) => {
  const $ = <T extends Element>(s: string, de: ParentNode = el) => de.querySelector<T>(s)!, $$ = <T extends Element>(s: string, de: ParentNode = el) => [...de.querySelectorAll<T>(s)];
  const id = el.dataset.leccion!, laminas = $$<HTMLElement>('.lamina'), losas = $$('.losas li'), seguir = $<HTMLButtonElement>('[data-seguir]'), atras = $<HTMLButtonElement>('[data-atras]');
  const escuchar = { signal: vida };

  // Las lecciones se abren en orden. Lo que ya se terminó una vez se puede repetir siempre
  const hecha = (x: string) => lecciones().get(x)?.estado === 'hecha', previa = el.dataset.previa, abierta = () => !previa || hecha(previa) || hecha(id);
  if (!abierta()) {
    const candado = $<HTMLElement>('[data-candado]'), voy = $<HTMLAnchorElement>('[data-voy]', candado); let toca = 1;
    while (hecha(`1.${toca}`)) toca++;
    voy.href = `/app/leccion/1-${toca}/`; voy.textContent = `Ir a la lección 1.${toca}`;
    el.classList.add('cerrada'); candado.hidden = false; $<HTMLElement>('h2', candado).focus({ preventScroll: true });
    // Puede que esté hecha en otro dispositivo
    void bajar().then(() => { if (!vida.aborted && abierta()) location.reload(); }).catch(() => {});
    return;
  }
  const saben = kanaSabidos();
  let actual = -1;

  const boton = (texto: string, activo = true) => { seguir.textContent = texto; seguir.disabled = !activo; };
  /** Dice la frase, mueve la boca una vez por golpe al ritmo de la voz y, si es un saludo, inclina al personaje. */
  let voz = 0;
  function hablar(actor: HTMLElement | null, ja: string, archivo: string, ritmo = 1, dura?: (segundos: number) => void) {
    const mia = ++voz, n = piezas(ja).flatMap(golpes).length; let suena = false;
    // Si el sonido está apagado o el navegador no lo deja sonar todavía, la boca se mueve igual
    void decirSolo(archivo, { ritmo, empieza: (s) => { suena = true; dura?.(s); void mover(actor, ja, mia, (s * 1000 - 300) / n); } }).then(() => { if (!suena && mia === voz) void mover(actor, ja, mia, 170); });
  }
  async function mover(actor: HTMLElement | null, ja: string, mia: number, paso: number) {
    const vale = () => mia === voz && !vida.aborted;
    if (!actor || quieto()) return;
    for (let i = 0; i < piezas(ja).flatMap(golpes).length && vale(); i++) { actor.dataset.pose = 'habla'; await esperar(paso * 0.56); if (!vale()) break; actor.dataset.pose = 'quieto'; await esperar(paso * 0.44); }
    if (vale() && /はじめまして|よろしく|ございます|ごめん|すみません|おやすみ/.test(ja)) { actor.dataset.pose = 'saluda'; await esperar(900); }
    if (mia === voz) actor.dataset.pose = 'quieto';
  }
  const brotar = (f: Element | null) => { if (!f || quieto()) return; f.classList.remove('brota'); void (f as HTMLElement).offsetWidth; f.classList.add('brota'); };

  const pasos: Record<string, (lamina: HTMLElement) => Paso> = {
    escena(lamina) {
      const lineas = $$<HTMLElement>('.lineas li', lamina), actor = (q?: string) => $<HTMLElement>(`[data-actor=${q}]`, lamina);
      let van = 0; const sitios: Quien[] = [];
      const poner = (n: number) => {
        van = n; sitios.length = 0;
        // Dos sitios: quien ya está se queda, y quien llega ocupa el del que no acaba de hablar
        for (const [i, l] of lineas.entries()) {
          const q = l.dataset.quien as Quien;
          if (i > n) break;
          if (!sitios.includes(q)) { if (sitios.length < 2) sitios.push(q); else sitios[sitios.indexOf(lineas[i - 1].dataset.quien as Quien) === 0 ? 1 : 0] = q; }
        }
        if (sitios.length < 2) { const otro = lineas.slice(n).find((l) => l.dataset.quien !== sitios[0]); if (otro) sitios.push(otro.dataset.quien as Quien); }
        for (const a of $$<HTMLElement>('.actor', lamina)) { const s = sitios.indexOf(a.dataset.actor as Quien); a.dataset.sitio = s < 0 ? '' : s ? 'der' : 'izq'; a.classList.toggle('dice', a.dataset.actor === lineas[n].dataset.quien); }
        lineas.forEach((l, i) => l.classList.toggle('ver', i === n));
        lamina.dataset.lado = sitios.indexOf(lineas[n].dataset.quien as Quien) ? 'der' : 'izq';
        brotar($('.fr', lineas[n])); hablar(actor(lineas[n].dataset.quien), lineas[n].dataset.ja!, lineas[n].dataset.suena!);
      };
      return { entra: () => { lamina.classList.add('teatro'); poner(0); }, sale: () => { voz++; }, sigue: () => van < lineas.length - 1 && (poner(van + 1), true), vuelve: () => van > 0 && (poner(van - 1), true) };
    },
    kana(lamina) {
      const datos = $$<HTMLElement>('.dato', lamina), fichas = $$<HTMLButtonElement>('[data-ver]', lamina), nota = $('[data-trazo-nota]', lamina);
      let van = 0, listo = false;
      const t = tablero($<SVGSVGElement>('[data-tablero]', lamina), ({ hecho, de, mal }) => {
        if (mal) nota.textContent = 'Casi. Empieza en el punto y sigue la forma gris.';
        else if (hecho === de) { nota.textContent = '¡Eso es!'; fichas[van].classList.add('hecha'); sonar('sello'); }
        else nota.textContent = `Trazo ${hecho + 1} de ${de}. Empieza en el punto.`;
      });
      const poner = (n: number) => {
        van = n; void decirSolo(archivoKana(fichas[n].textContent!)!); datos.forEach((d, i) => d.classList.toggle('ver', i === n)); fichas.forEach((f, i) => f.setAttribute('aria-current', String(i === n)));
        nota.textContent = 'Después, repásalo tú con el dedo o el ratón.'; t.poner(JSON.parse(datos[n].dataset.trazos!) as string[]);
      };
      fichas.forEach((f, i) => f.addEventListener('click', () => poner(i)));
      $('[data-otra]', lamina).addEventListener('click', () => { t.ver(); sonar('pincel'); });
      return { entra: () => { poner(listo ? datos.length - 1 : 0); listo = true; }, sale: () => t.parar(), sigue: () => van < datos.length - 1 && (poner(van + 1), true), vuelve: () => van > 0 && (poner(van - 1), true) };
    },
    video(lamina) {
      const planos = $$<HTMLElement>('.planos li', lamina), barras = $$<HTMLElement>('.tiempo s', lamina), pausa = $<HTMLButtonElement>('[data-video=pausa]', lamina), ritmo = $<HTMLButtonElement>('[data-video=ritmo]', lamina), cine = $<HTMLElement>('.cine', lamina);
      let van = 0, pasado = 0, corre = false, vel = 1, antes = 0, cuadro = 0;
      // La explicación aún no tiene voz: el tiempo sale de lo que se tarda en leer el subtítulo, y nunca corta lo que se dice en japonés
      const dura = planos.map((p) => Math.max(3200, Number(p.dataset.voz) * 62 + (p.querySelector('.cartel') ? 900 : 0)));
      const pintar = () => { barras.forEach((b, i) => { b.style.scale = `${i < van ? 1 : i > van ? 0 : Math.min(1, pasado / dura[van])} 1`; }); };
      const poner = (n: number) => {
        van = n; pasado = 0;
        planos.forEach((p, i) => p.classList.toggle('ver', i === n));
        const quien = planos[n].dataset.quien;
        for (const a of $$<HTMLElement>('.actor', cine)) a.classList.toggle('sale-a-escena', a.dataset.actor === quien);
        lamina.classList.toggle('con-actor', !!quien);
        if (!quieto()) { const c = $<HTMLElement>('.cortina', cine); c.classList.remove('abre'); void c.offsetWidth; c.classList.add('abre'); }
        brotar($('.fr', planos[n]));
        voz++; callar(); const { ja, suena } = planos[n].dataset;
        if (ja && suena && corre) hablar(quien ? $<HTMLElement>(`[data-actor=${quien}]`, cine) : null, ja, suena, vel, (s) => { dura[n] = Math.max(dura[n], s * vel * 1000 + 700); });
        pintar();
      };
      const marcar = () => { pausa.setAttribute('aria-label', corre ? 'Pausa' : van === planos.length - 1 && pasado >= dura[van] ? 'Ver otra vez' : 'Seguir viendo'); pausa.firstElementChild!.className = corre ? 'pausa' : 'marcha'; lamina.classList.toggle('parado', !corre); };
      const andar = (t: number) => {
        if (!corre) return;
        pasado += antes ? Math.min(100, t - antes) * vel : 0; antes = t; pintar();
        if (pasado >= dura[van]) { if (van < planos.length - 1) poner(van + 1); else { corre = false; marcar(); boton('Seguir'); return; } }
        cuadro = requestAnimationFrame(andar);
      };
      const mover = (si: boolean) => { if (!si) callar(); cancelAnimationFrame(cuadro); corre = si; antes = 0; if (si) { if (van === planos.length - 1 && pasado >= dura[van]) poner(0); cuadro = requestAnimationFrame(andar); } marcar(); };
      pausa.addEventListener('click', () => mover(!corre));
      $('[data-video=antes]', lamina).addEventListener('click', () => { poner(Math.max(0, pasado > 1200 ? van : van - 1)); marcar(); });
      $('[data-video=luego]', lamina).addEventListener('click', () => { poner(Math.min(planos.length - 1, van + 1)); marcar(); });
      ritmo.addEventListener('click', () => { vel = vel === 1 ? 0.75 : 1; ritmo.setAttribute('aria-pressed', String(vel !== 1)); });
      document.addEventListener('visibilitychange', () => { if (document.hidden && corre) mover(false); }, escuchar);
      vida.addEventListener('abort', () => cancelAnimationFrame(cuadro));
      return { entra: () => { corre = !quieto(); poner(0); mover(corre); }, sale: () => { mover(false); voz++; }, boton: 'Saltar el vídeo' };
    },
    palabras: (lamina) => ({ entra: () => { for (const f of $$('.fr', lamina)) brotar(f); } }),
    oido(lamina) {
      let habla = 0;
      const decir = async (b: HTMLElement) => {
        const mia = ++habla, bola = $<SVGElement>('.voz', b); for (const o of $$('[data-altura]', lamina)) o.classList.remove('habla');
        b.classList.add('habla');
        // La bola va al paso de la voz. Si no puede sonar, se oye la subida y la bajada con notas
        const seg = await new Promise<number>((r) => { void decirVoz(b.dataset.suena!, { empieza: r }).then(() => r(0)); }); if (mia !== habla || vida.aborted) return;
        const letras = $$<SVGElement>('[data-m]', b), paso = seg ? (seg * 1000 - 300) / letras.length : 340;
        for (const [i, m] of letras.entries()) { m.classList.add('suena'); bola.style.transform = `translate(${m.dataset.x}px, ${m.dataset.y}px)`; if (!seg) sonar('nota', m.dataset.alta === 'si' ? 3 : 1); await esperar(paso + (seg && !i ? 60 : 0)); m.classList.remove('suena'); if (mia !== habla || vida.aborted) return; }
        b.classList.remove('habla');
      };
      for (const b of $$<HTMLElement>('[data-altura]', lamina)) b.addEventListener('click', () => void decir(b));
      return { sale: () => { habla++; } };
    },
    practica(lamina) {
      let p: ReturnType<typeof practicar> | undefined, acabada = false;
      const lista = JSON.parse(el.dataset.practica!) as Ejercicio[];
      return {
        entra() {
          acabada = false;
          p = practicar(lamina, lista, {
            medir: (item, bien) => anotar([...item].length === 1 && el.dataset.kana!.includes(item) || /^[ぁ-ん]$/.test(item) ? 'kana' : 'palabra', item, bien),
            boton: (t, si) => boton(t, si),
            pinta: () => sabidos(lamina, saben),
            avance: (n, de) => { (losas[actual] as HTMLElement).style.setProperty('--parte', String(n / de)); },
            fin({ bien, de }) {
              acabada = true;
              const nota = Math.round((bien / de) * 100); avanzar({ leccion: id, estado: 'hecha', mejor: nota });
              $('[data-nota]').textContent = `Has acertado ${bien} de ${de} a la primera. ${$('[data-nota]').textContent!.replace(/^Has.*?primera\. /, '')}`;
              void subir().catch(() => {});
              ir(actual + 1);
            },
          });
          sabidos(lamina, saben);
        },
        sigue: () => { if (acabada) return false; p!.seguir(); sabidos(lamina, saben); return true; },
        boton: 'Seguir',
      };
    },
    hablar(lamina) {
      const caja = $<HTMLElement>('[data-graba]', lamina), b = $<HTMLButtonElement>('[data-micro]', lamina), audio = $<HTMLAudioElement>('audio', lamina), dice = $('[role=status]', lamina);
      let graba: MediaRecorder | undefined, tope = 0;
      const soltar = () => { if (audio.src) { URL.revokeObjectURL(audio.src); audio.removeAttribute('src'); audio.hidden = true; } };
      const parar = () => { clearTimeout(tope); if (graba?.state === 'recording') graba.stop(); };
      if (navigator.mediaDevices && 'MediaRecorder' in window) caja.hidden = false;
      b.addEventListener('click', async () => {
        if (graba?.state === 'recording') { parar(); return; }
        try {
          const son = await navigator.mediaDevices.getUserMedia({ audio: true }), trozos: Blob[] = [];
          if (vida.aborted) { son.getTracks().forEach((t) => t.stop()); return; }
          soltar(); graba = new MediaRecorder(son);
          graba.ondataavailable = (e) => trozos.push(e.data);
          graba.onstop = () => {
            son.getTracks().forEach((t) => t.stop()); b.setAttribute('aria-pressed', 'false'); $('span', b).textContent = 'Grabarme otra vez';
            if (vida.aborted) return;
            audio.src = URL.createObjectURL(new Blob(trozos, { type: graba!.mimeType })); audio.hidden = false; dice.textContent = 'Escúchate y compárate con la frase. Esto no puntúa.';
          };
          graba.start(); b.setAttribute('aria-pressed', 'true'); $('span', b).textContent = 'Parar'; tope = window.setTimeout(parar, 30000);
        } catch { dice.textContent = 'No se puede usar el micrófono. Revisa el permiso del navegador, o dilo en voz alta sin grabarte.'; }
      });
      vida.addEventListener('abort', () => { parar(); soltar(); });
      return { sale: parar };
    },
    cierre: () => ({ entra: () => { sonar('logro'); } }),
  };
  const listos = laminas.map((l) => pasos[l.dataset.tipo!]?.(l) ?? {});

  // Una flecha avisa de que la lámina sigue más abajo
  const mueble = $<HTMLElement>('.marco'), mirar = () => { const l = laminas[actual]; mueble.classList.toggle('mas', !!l && getComputedStyle(l).overflowY !== 'hidden' && l.scrollHeight - l.clientHeight - l.scrollTop > 24); };
  const tamano = new ResizeObserver(mirar), cambios = new MutationObserver(() => requestAnimationFrame(mirar));
  for (const l of laminas) { l.addEventListener('scroll', mirar, { passive: true }); tamano.observe(l); }
  cambios.observe(mueble, { childList: true, subtree: true });
  vida.addEventListener('abort', () => { tamano.disconnect(); cambios.disconnect(); });

  function ir(n: number, atrasado = false) {
    if (n < 0 || n >= laminas.length || n === actual) return;
    const antes = laminas[actual], nueva = laminas[n];
    listos[actual]?.sale?.(); callar();
    if (antes) {
      antes.classList.remove('ver');
      if (!quieto()) { const mueve = atrasado ? nueva : antes; mueve.classList.add(atrasado ? 'vuelve' : 'sale'); setTimeout(() => mueve.classList.remove('sale', 'vuelve'), 520); }
      sonar('papel');
    }
    actual = n; el.dataset.paso = String(n);
    nueva.classList.add('ver'); nueva.scrollTop = 0;
    // En el cierre ya no queda nada por hacer: la barra se llena entera
    const fin = n === laminas.length - 1;
    losas.forEach((l, i) => { l.classList.toggle('hecha', i < n || fin); l.classList.toggle('ahora', i === n && !fin); });
    $<HTMLElement>('footer').classList.toggle('fin', fin);
    atras.disabled = n === 0; boton(listos[n].boton ?? 'Seguir');
    listos[n].entra?.(); mirar();
    if (antes && !nueva.contains(document.activeElement)) $<HTMLElement>('h2', nueva)?.focus({ preventScroll: true });
    history.replaceState(history.state, '', n ? `#paso-${n + 1}` : location.pathname);
    if (n === 1) avanzar({ leccion: id, estado: 'empezada', mejor: 0 });
  }
  seguir.addEventListener('click', () => { if (!listos[actual].sigue?.()) ir(actual + 1); });
  atras.addEventListener('click', () => { if (listos[actual].vuelve?.()) return; ir(actual - 1, true); });

  const romaji = $<HTMLButtonElement>('[data-romaji]'), verRomaji = (si: boolean) => { el.classList.toggle('con-romaji', si); romaji.setAttribute('aria-pressed', String(si)); };
  romaji.hidden = false;
  try { verRomaji(localStorage.getItem('kotomichi:romaji') === 'si'); } catch { /* sin almacenamiento */ }
  romaji.addEventListener('click', () => { const si = !el.classList.contains('con-romaji'); verRomaji(si); try { localStorage.setItem('kotomichi:romaji', si ? 'si' : 'no'); } catch { /* sin almacenamiento */ } });
  el.addEventListener('click', (e) => { const f = (e.target as Element).closest('.fr'); if (f && !f.closest('button')) f.classList.toggle('abierta'); });

  sabidos(el, saben);
  el.classList.add('activa'); $<HTMLElement>('footer').hidden = false;
  // Al recargar se sigue en la misma lámina. La práctica no se guarda a medias, y el final hay que ganárselo
  ir(Math.min(Math.max(0, Number(location.hash.match(/^#paso-(\d+)$/)?.[1] ?? 1) - 1), laminas.length - 2));
});
