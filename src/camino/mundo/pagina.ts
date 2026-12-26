/**
 * El lado de la página: mide los huecos, escucha el ratón y el dedo, y pone cada cuadro en su sitio.
 * El lienzo va pegado al papel y es algo más alto que la pantalla. Al bajar, el navegador mueve lienzo y textos
 * a la vez, así que las islas no tiemblan ni la página se frena aunque el 3D vaya retrasado construyendo.
 * El motor sigue vivo al cambiar de pantalla (viaje.ts), con todo lo que ya tiene construido.
 */
import { comprobar, ligero } from './equipo';
import type { Gesto } from './habitacion';
import { SOBRA, type Aviso, type Cual, type Cuadro, type Inicial, type Medidas, type Mora, type Motor, type Suceso } from './motor';
import type { Orden, Respuesta } from './obrero';
import obrero3D from './obrero.ts?worker&url';

/** Las pantallas de juego refrescan 300 veces por segundo: con unas 75 el movimiento ya es suave y la gráfica descansa. */
const MINIMO = 12;
/** En reposo, en el móvil se pinta a 30 cuadros: el vaivén es lento y así no se calienta. */
const REPOSO = ligero ? 30 : 0;
/** Safari se queda con el 3D en la página hasta probarlo en un iPhone de verdad: ?hilo=1 lo activa en ese teléfono y ?hilo=0 lo quita. */
const enSafari = (() => {
  const pide = new URLSearchParams(location.search).get('hilo');
  try { if (pide === '1') localStorage.setItem('kotomichi:hilo', 'si'); else if (pide === '0') localStorage.removeItem('kotomichi:hilo'); return localStorage.getItem('kotomichi:hilo') === 'si'; } catch { return pide === '1'; }
})();
export const conHilo = () => typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && 'transferToImageBitmap' in OffscreenCanvas.prototype && (enSafari || !/^((?!chrom|android|firefox).)*safari/i.test(navigator.userAgent));
const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;

/** Lo que cambia de una pantalla a otra. */
interface Sesion { avisar: (a: Aviso) => void; poner: (sitio: number, alzada: number, imagen?: ImageBitmap) => void }
interface Puesto { motor: Motor; aparte: boolean; canvas?: HTMLCanvasElement; vez: number; sesion?: Sesion }
const puestos = new Map<Cual, Promise<Puesto>>();
/** Islas que el motor ya tiene listas para enseñar al momento. */
export const hechas = new Set<string>();

/** Pide el motor sin quitar sitio a la página: cuando haga falta, ya estará aquí. */
export const pedir3D = () => { if (conHilo()) void fetch(obrero3D, { priority: 'low' }).catch(() => {}); };

function enOtroHilo(cual: Cual, forzar: boolean): Promise<Puesto> {
  const obrero = new Worker(obrero3D, { type: 'module', name: ligero ? 'ligero' : 'completo' }), mandar = (o: Orden) => obrero.postMessage(o);
  return new Promise((sale, falla) => {
    let puesto: Puesto | undefined;
    const mal = (por: string) => { if (puesto) puesto.sesion?.avisar({ t: 'fallo' }); else { obrero.terminate(); falla(new Error(por)); } };
    obrero.onerror = (e) => mal(e.message || 'no ha cargado');
    obrero.onmessage = ({ data }: MessageEvent<Respuesta>) => {
      if (data.t === 'listo') {
        puesto = {
          aparte: true, vez: 0,
          motor: { empezar: (inicial) => mandar({ t: 'empezar', vez: puesto!.vez, inicial }), medir: (m) => mandar({ t: 'medir', m }), pintar: (c) => { mandar({ t: 'pintar', c }); return true; }, dormir: () => mandar({ t: 'dormir' }), suceso: (s) => mandar({ t: 'suceso', s }), quitar: () => obrero.terminate() },
        };
        sale(puesto);
      } else if (data.t === 'roto') mal(data.por);
      else if (data.t === 'aviso' && data.a.t === 'hecha') hechas.add(data.a.id);
      else if (data.vez !== puesto?.vez) { if (data.t === 'pintado') data.imagen?.close(); }
      else if (data.t === 'pintado') puesto.sesion?.poner(data.sitio, data.alzada, data.imagen);
      else puesto.sesion?.avisar(data.a);
    };
    mandar({ t: 'crear', cual, forzar });
  });
}
async function enLaPagina(cual: Cual, forzar: boolean): Promise<Puesto> {
  const canvas = document.createElement('canvas');
  comprobar(canvas, forzar);
  const { crearMotor } = await import('./motores');
  canvas.setAttribute('aria-hidden', 'true');
  const puesto: Puesto = { aparte: false, vez: 0, canvas, motor: await crearMotor(cual, canvas, (a) => { if (a.t === 'hecha') hechas.add(a.id); else puesto.sesion?.avisar(a); }) };
  return puesto;
}
/** El motor de cada clase se crea una vez por visita. */
const motorDe = (cual: Cual, forzar: boolean) => {
  if (!puestos.has(cual)) puestos.set(cual, conHilo() ? enOtroHilo(cual, forzar).catch(() => enLaPagina(cual, forzar)) : enLaPagina(cual, forzar));
  return puestos.get(cual)!;
};

/** Monta el 3D en la pantalla actual. Se resuelve al enseñar el primer cuadro. `vida` termina al salir de ella. */
export async function montar(cual: Cual, marco: HTMLElement, vida: AbortSignal) {
  const forzar = marco.dataset.forzar !== undefined, puesto = await motorDe(cual, forzar), { motor, aparte } = puesto;
  if (vida.aborted) return;
  const piezas = [...marco.querySelectorAll<HTMLElement>(cual === 'mundo' ? '[data-isla]' : '[data-figura]')], zonas = cual === 'mundo' ? [...marco.querySelectorAll<HTMLElement>('[data-zona]')] : [];
  const inicial: Inicial = { forzar, zonas: zonas.map((z) => z.dataset.zona!), piezas: piezas.map((p) => ({ id: (p.dataset.isla ?? p.dataset.figura)!, girar: p.dataset.girar !== undefined, gesto: p.dataset.gesto as Gesto | undefined })) };
  let canvas = marco.querySelector<HTMLCanvasElement>(':scope > canvas')!;
  const papel = aparte ? canvas.getContext('bitmaprenderer') : null;
  // Los estilos de Astro van atados a un atributo del lienzo de la página: el del motor tiene que llevarlo también, o empujaría el contenido
  if (puesto.canvas) { for (const n of canvas.getAttributeNames()) if (n.startsWith('data-astro')) puesto.canvas.setAttribute(n, ''); puesto.canvas.style.transition = 'none'; canvas.replaceWith(puesto.canvas); canvas = puesto.canvas; void canvas.offsetWidth; canvas.style.transition = ''; }

  let ocupado = false, terminado = false, estreno: () => void, fracaso: (e: Error) => void;
  const primero = new Promise<void>((bien, mal) => { estreno = bien; fracaso = mal; });
  const poner: Sesion['poner'] = (sitio, alzada, imagen) => {
    ocupado = false;
    if (terminado || (aparte && !imagen)) return;
    // Imagen y sitio cambian en el mismo cuadro: no se nota el salto
    if (imagen) papel!.transferFromImageBitmap(imagen);
    canvas.style.height = `${alzada}px`;
    canvas.style.transform = `translateY(${sitio}px)`;
    if (marco.dataset.activo === undefined) { marco.dataset.activo = ''; estreno(); }
  };
  const avisar = (a: Aviso) => {
    if (terminado) return;
    if (a.t === 'lista') piezas[a.i].classList.add('lista');
    else if (a.t === 'ms') marco.dataset.milisegundos = a.ms.toFixed(1);
    else if (a.t === 'fallo') { salir(); motor.quitar(); hechas.clear(); puestos.set(cual, Promise.reject(new Error('el 3D se ha parado'))); puestos.get(cual)!.catch(() => {}); delete marco.dataset.activo; for (const p of piezas) p.classList.remove('lista'); fracaso(new Error('el 3D se ha parado')); }
  };
  if (aparte && !papel) throw new Error('sin lienzo');
  puesto.vez++;
  puesto.sesion = { avisar, poner };
  motor.empezar(inicial);

  const regla = document.createElement('div');
  regla.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
  marco.append(regla);
  let medidas: Medidas | undefined, huella = '', dormido = false, siesta = 0;
  const medir = () => {
    const base = marco.getBoundingClientRect(), ancho = marco.clientWidth, alto = regla.offsetHeight;
    if (!ancho || !alto || terminado) return;
    const cajas = piezas.map((p) => { const r = p.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; }), bordes = zonas.map((z) => z.getBoundingClientRect().top - base.top), medio = marco.querySelector<HTMLElement>(':scope > .dentro'), corte = medio ? { y: medio.offsetTop, h: medio.offsetHeight } : undefined;
    medidas = {
      ancho, alto, largo: base.height, puntos: devicePixelRatio, alzada: Math.min(Math.max(1, Math.round(base.height)), Math.round(alto * (1 + 2 * SOBRA))),
      piezas: cajas, zonas: bordes.map((y, i) => ({ y, h: (bordes[i + 1] ?? base.height) - y - (i ? 0 : corte?.h ?? 0) })), corte,
    };
    const nueva = JSON.stringify(medidas);
    if (nueva === huella) return;
    huella = nueva; sitio = -1; pintado = 0;
    if (!dormido) motor.medir(medidas);
  };

  const suceso = (s: Suceso) => { if (!terminado) motor.suceso(s); }, raton = { x: innerWidth / 2, y: innerHeight / 2 }, opciones = { signal: vida };
  addEventListener('pointermove', (e) => { raton.x = e.clientX; raton.y = e.clientY; }, { signal: vida, passive: true });
  piezas.forEach((el, i) => {
    if (cual === 'vitrina') {
      el.addEventListener('mora', (e) => suceso({ t: 'mora', i, m: (e as CustomEvent<Mora>).detail }), opciones);
      el.addEventListener('click', () => suceso({ t: 'toque', i }), opciones);
      return;
    }
    el.addEventListener('pointerenter', () => suceso({ t: 'encima', i, si: true }), opciones);
    el.addEventListener('pointerleave', () => suceso({ t: 'encima', i, si: false }), opciones);
    el.addEventListener('gesto', (e) => suceso({ t: 'gesto', i, g: (e as CustomEvent<Gesto>).detail }), opciones);
    if (el.dataset.girar === undefined) return;
    let desde: number | null = null;
    el.addEventListener('pointerdown', (e) => { desde = e.clientX; el.setPointerCapture(e.pointerId); }, opciones);
    el.addEventListener('pointermove', (e) => { if (desde !== null) { suceso({ t: 'girar', i, d: (e.clientX - desde) * 0.011 }); desde = e.clientX; } }, opciones);
    for (const tipo of ['pointerup', 'pointercancel'] as const) el.addEventListener(tipo, () => { desde = null; }, opciones);
  });

  let cuadro = 0, ultimo = 0, visible = true, sitio = -1, antes = NaN, movido = 0, pintado = 0;
  const pedir = (ahora: number) => {
    if (!medidas || terminado) return;
    const m = marco.getBoundingClientRect(), { alto, alzada, largo } = medidas;
    if (Math.abs(m.top - antes) > 0.5) movido = ahora;
    antes = m.top;
    // De una en una: si el motor está construyendo, se espera a que termine
    if (ocupado || ahora - pintado < (REPOSO && ahora - movido > 500 ? 1000 / REPOSO - 6 : MINIMO)) return;
    const arriba = Math.min(Math.max(0, -m.top), Math.max(0, largo - alto)), ideal = Math.round(Math.min(Math.max(0, arriba - alto * SOBRA), Math.max(0, largo - alzada)));
    if (sitio < 0 || Math.abs(ideal - sitio) > alto * SOBRA * 0.4) sitio = ideal;
    const c: Cuadro = {
      debido: REPOSO && ahora - movido > 500 ? 1000 / REPOSO : MINIMO,
      paso: ultimo ? ahora - ultimo : 16, quieto: ahora - movido > 160, reposo: memoria >= 4 && (aparte || ahora - movido > 1500), arriba, sitio, raton, ventana: { w: innerWidth, h: innerHeight },
      hora: marco.dataset.hora ? Number(marco.dataset.hora) : undefined, techo: m.top + arriba, izquierda: m.left,
    };
    if (cual === 'vitrina') c.figuras = piezas.map((p) => { const r = p.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, dentro: p.dataset.dentro !== undefined, paso: Number(p.dataset.paso ?? 0) }; });
    ultimo = pintado = ahora; ocupado = true;
    const hay = motor.pintar(c);
    if (!aparte) { ocupado = false; if (hay) poner(sitio, alzada); }
  };
  const bucle = (ahora: number) => { cuadro = requestAnimationFrame(bucle); pedir(ahora); };
  /** Con dos lienzos en la portada, el móvil se queda sin memoria: el que no se ve suelta el suyo. */
  const dormir = () => { if (terminado || dormido || marco.dataset.activo === undefined) return; dormido = true; motor.dormir(); };
  const ajustar = () => {
    cancelAnimationFrame(cuadro); clearTimeout(siesta); ultimo = 0;
    if (terminado) return;
    if (!visible || document.hidden) { if (document.hidden) dormir(); else siesta = window.setTimeout(dormir, 1200); return; }
    if (dormido && medidas) { dormido = false; sitio = -1; pintado = 0; motor.medir(medidas); pedir(performance.now()); }
    cuadro = requestAnimationFrame(bucle);
  };
  const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; ajustar(); }, { rootMargin: '400px' }), observador = new ResizeObserver(medir);
  function salir() {
    if (terminado) return;
    terminado = true;
    cancelAnimationFrame(cuadro); clearTimeout(siesta); observador.disconnect(); vista.disconnect(); regla.remove();
  }
  vida.addEventListener('abort', () => {
    salir(); estreno();
    // La vitrina solo está en la portada: al salir se libera
    if (cual === 'vitrina') { motor.quitar(); puestos.delete(cual); }
  }, { once: true });
  document.addEventListener('visibilitychange', ajustar, opciones);
  medir(); observador.observe(marco); observador.observe(regla); vista.observe(marco);
  // El primero no espera al siguiente refresco: durante un cambio de página el navegador no da ninguno
  pedir(performance.now());
  ajustar();
  await primero;
}
