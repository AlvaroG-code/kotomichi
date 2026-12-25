/**
 * Pinta las islas en 3D detrás del HTML. Un solo lienzo acompaña la página:
 * cada isla se coloca en el hueco [data-isla] que le toca, así que los textos,
 * los enlaces y el orden de lectura siguen siendo HTML normal.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { adornosDe, type Adorno } from './adornos';
import { RADIO, constructores, type Isla } from './islas';
import { asentar } from './asentar';
import { ligero } from './equipo';
import type { Gesto } from './habitacion';
import { cargarFuji, fujiListo } from './fuji';
import { viento } from './hierba';
import { ALCANCE, crearLienzo, nitidez, vigilar } from './lienzo';
import { C, encenderHalos, redonda } from './piezas';

const DISTANCIA = 40, CAMPO = 28, ANCHO_ISLA = 0.84, SUELO = 0.66, INCLINACION = 0.38;
const ROTULOS = 'すしほんえきカフェであいおにぎりラーメンとまれ北月火水木金土日';

/** Giro inicial de las islas que tienen una cara mejor. */
export const GIRO: Record<string, number> = { portada: 0, perdido: -0.85, inicio: -0.52 };

/** Píxeles por unidad del modelo. La portada lleva una isla algo mayor. */
const escalaDe = (id: string, ancho: number) => (ancho * ANCHO_ISLA) / ((id === 'portada' ? RADIO + 0.35 : RADIO) * 2);

export const letrasListas = () => Promise.all([document.fonts.load('64px "Dela Gothic One"', ROTULOS), document.fonts.load('600 64px "Shippori Mincho"', '猫言'), document.fonts.load('600 64px "Klee One"', '水犬本猫')]);

export function montarLuces(escena: THREE.Scene, render: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: ligero ? 128 : 256 }).texture;
  pmrem.dispose();
  const cielo = new THREE.HemisphereLight('#ffffff', '#8f7cff', 1);
  const sol = new THREE.DirectionalLight('#fff4dc', 2.6);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(ligero ? 1024 : 2048);
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 3.5;
  const s = sol.shadow.camera;
  s.left = ligero ? -10 : -20; s.right = ligero ? 10 : 20; s.top = 14; s.bottom = -14; s.near = 1; s.far = 60;
  // Contraluz suave: separa las piezas del fondo
  const contra = new THREE.DirectionalLight('#ffd9f0', 0.9);
  escena.add(cielo, sol, sol.target, contra, contra.target);
  const dia = new THREE.Color('#fff4dc'), noche = new THREE.Color('#8ea2ff');
  return {
    seguir(y: number) { sol.position.set(-9, y + 16, 18); sol.target.position.set(0, y, 0); contra.position.set(12, y + 9, -14); contra.target.position.set(0, y, 0); },
    /** 0 es pleno día y 1 noche cerrada. */
    hora(n: number) {
      sol.intensity = 3.1 - n * 1.5; sol.color.lerpColors(dia, noche, n);
      cielo.intensity = 0.55 - n * 0.15; escena.environmentIntensity = 0.56 - n * 0.2;
      encenderHalos(n);
    },
  };
}

export function crearRender(canvas: HTMLCanvasElement, extra: THREE.WebGLRendererParameters = {}) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', ...extra });
  // Preguntar si cada programa ha compilado bien detiene la página: solo mientras se desarrolla
  r.debug.checkShaderErrors = import.meta.env.DEV;
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}

/** Curva de la noche según lo que se ha bajado: día, atardecer, noche y amanecer en el paso. */
const nocheEn = (v: number) => THREE.MathUtils.smoothstep(v, 0.3, 0.6) * (1 - THREE.MathUtils.smoothstep(v, 0.86, 0.98));

interface Hueco { id: string; el: HTMLElement; x: number; y: number; ancho: number; raiz: THREE.Group; isla?: Isla; giro: number; meta: number; vuelta: number; encima: boolean; nace: number }

export async function montarMundo(marco: HTMLElement, canvas: HTMLCanvasElement, alFallar: () => void): Promise<() => void> {
  await letrasListas();
  const render = crearRender(canvas);
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(CAMPO, 1, 1, 90);
  const luces = montarLuces(escena, render);
  const fin = new AbortController();
  const { signal } = fin;

  const huecos: Hueco[] = [...marco.querySelectorAll<HTMLElement>('[data-isla]')].map((el, i) => {
    const raiz = new THREE.Group();
    raiz.rotation.x = INCLINACION;
    escena.add(raiz);
    return { id: el.dataset.isla!, el, x: 0, y: 0, ancho: 0, raiz, giro: 0, meta: 0, vuelta: GIRO[el.dataset.isla!] ?? (i % 2 ? 0.22 : -0.22), encima: false, nace: -1 };
  });

  const piedras = new THREE.InstancedMesh(redonda(1, 0.32, 0.42, ligero ? 2 : 3, 0.14), new THREE.MeshStandardMaterial({ roughness: 0.35 }), 500);
  piedras.castShadow = true;
  piedras.frustumCulled = false;
  escena.add(piedras);
  let losas: { p: THREE.Vector3; a: number; n: number }[] = [];

  // Nubes, grullas, faroles y fuegos: solo donde hay cielo por franjas
  const franjas = [...marco.querySelectorAll<HTMLElement>('[data-zona]')];
  const adornos = adornosDe(franjas.map((f) => f.dataset.zona!), !!marco.querySelector('[data-isla=portada]')).map((a) => ({ ...a, raiz: new THREE.Group(), base: new THREE.Vector3(), medio: a.alto ?? 0.6, pieza: undefined as ReturnType<Adorno['crear']> | undefined }));
  for (const a of adornos) escena.add(a.raiz);

  let ancho = 0, alto = 0, k = 0, largo = 0, densidad = nitidez();
  const lienzo = crearLienzo(marco, canvas, render, camara);
  const medir = () => {
    const base = marco.getBoundingClientRect();
    if (!lienzo.medir(densidad)) return;
    ancho = canvas.clientWidth; largo = base.height; alto = ancho / camara.aspect;
    k = (2 * DISTANCIA * Math.tan(THREE.MathUtils.degToRad(CAMPO / 2))) / alto;
    for (const h of huecos) {
      const r = h.el.getBoundingClientRect();
      h.ancho = r.width;
      h.x = (r.left - base.left + r.width / 2 - ancho / 2) * k;
      h.y = -(r.top - base.top + r.height * SUELO) * k;
      h.raiz.position.set(h.x, h.y, 0);
      h.raiz.scale.setScalar(escalaDe(h.id, r.width) * k);
    }
    const altos = new Map(franjas.map((f, i) => {
      const r = f.getBoundingClientRect(), sigue = franjas[i + 1]?.getBoundingClientRect().top ?? base.bottom;
      return [f.dataset.zona!, [r.top - base.top, sigue - r.top]] as const;
    }));
    for (const a of adornos) {
      const [arriba, mide] = altos.get(a.zona)!, lejania = (DISTANCIA - a.z) / DISTANCIA;
      // En ventanas estrechas los adornos encogen para no tapar las islas
      const talla = a.tam * Math.min(1, Math.max(0.55, ancho / 1440));
      a.base.set(a.x * (ancho / 2) * k * lejania, -(arriba + mide * a.y) * k, a.z);
      a.raiz.scale.setScalar(talla * k * lejania);
    }
    trazarCamino();
  };

  /** Losas entre isla e isla, en forma de S, como la línea discontinua de una carretera. */
  function trazarCamino() {
    losas = [];
    const color = new THREE.Color();
    const paradas = huecos.filter((h) => h.id !== 'portada');
    const portada = huecos.find((h) => h.id === 'portada');
    (portada ? [portada, ...paradas] : paradas).forEach((a, i, todas) => {
      const b = todas[i + 1];
      // En pantallas estrechas el primer tramo pisaría el título
      if (!b || (a.id === 'portada' && ancho < 832)) return;
      const ra = (a.ancho * k) / 2, rb = (b.ancho * k) / 2, y0 = a.y - ra * 0.35, y1 = b.y + rb * (b.id === 'el-paso' ? 1.4 : 0.7), ym = a.id === 'portada' ? y1 + (y0 - y1) * 0.2 : (y0 + y1) / 2 - (y0 - y1) * 0.08, dx = b.x - a.x;
      const curva = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x, y0, -1.5), new THREE.Vector3(a.x + dx * 0.05, ym + (y0 - ym) * 0.4, -1), new THREE.Vector3(a.x + dx * 0.24, ym, -0.4),
        new THREE.Vector3(a.x + dx * 0.76, ym, -0.4), new THREE.Vector3(b.x - dx * 0.05, ym - (ym - y1) * 0.5, -1), new THREE.Vector3(b.x, y1 - rb * 0.3, -2.5),
      ], false, 'centripetal');
      const pasos = Math.max(4, Math.round(curva.getLength() / (34 * k)));
      for (let j = 0; j <= pasos && losas.length < 500; j++) {
        const u = j / pasos, t = curva.getTangentAt(u);
        piedras.setColorAt(losas.length, color.set(i === (portada ? 1 : 0) ? C.sol : C.blanco));
        losas.push({ p: curva.getPointAt(u), a: Math.atan2(t.y, t.x), n: losas.length });
      }
    });
    piedras.count = losas.length;
    if (piedras.instanceColor) piedras.instanceColor.needsUpdate = true;
  }

  medir();
  const observador = new ResizeObserver(medir);
  observador.observe(marco);
  if (!ligero) observador.observe(canvas);

  // El puntero inclina un poco el mundo; las islas se giran al pasar por encima o al arrastrar.
  const puntero = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { puntero.x = e.clientX / innerWidth - 0.5; puntero.y = e.clientY / innerHeight - 0.5; }, { signal, passive: true });
  for (const h of huecos) {
    h.el.addEventListener('pointerenter', () => { h.encima = true; }, { signal });
    h.el.addEventListener('pointerleave', () => { h.encima = false; }, { signal });
    h.el.addEventListener('gesto', (e) => h.isla?.gesto?.((e as CustomEvent<Gesto>).detail), { signal });
    if (h.el.dataset.girar === undefined) continue;
    let desde: number | null = null;
    h.el.addEventListener('pointerdown', (e) => { desde = e.clientX; h.el.setPointerCapture(e.pointerId); }, { signal });
    h.el.addEventListener('pointermove', (e) => { if (desde !== null) { h.meta += (e.clientX - desde) * 0.011; desde = e.clientX; } }, { signal });
    for (const tipo of ['pointerup', 'pointercancel'] as const) h.el.addEventListener(tipo, () => { desde = null; }, { signal });
  }

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 0, 1), uno = new THREE.Vector3(), talla = new THREE.Vector3();
  let cuadro = 0, ultimo = 0, tiempo = 0, visible = true, sombra = 0, espera = 3;

  /** Prepara la pieza en la tarjeta gráfica sin parar la página, y la muestra cuando está lista. */
  let preparando = false;
  const respiro = () => new Promise<void>((sigue) => { setTimeout(sigue, 30); });
  const estrenar = async (pieza: { grupo: THREE.Object3D }, donde: THREE.Object3D, antes?: () => Promise<void>, listo?: () => void) => {
    preparando = true;
    try { await antes?.(); if (!signal.aborted) await render.compileAsync(pieza.grupo, camara, escena); } catch { /* se muestra igual */ }
    preparando = false;
    if (signal.aborted) return;
    donde.add(pieza.grupo);
    listo?.();
    sombra = 0; espera = 4;
  };
  const vigila = vigilar(marco, [() => { densidad = ligero ? 1.1 : 1; medir(); }, () => { render.shadowMap.enabled = false; escena.traverse((o) => { if (o instanceof THREE.Mesh) for (const m of [o.material].flat()) m.needsUpdate = true; }); }], () => { desmontar(); alFallar(); });
  // Las sombras no necesitan ir a la misma velocidad que la imagen
  render.shadowMap.autoUpdate = false;

  const pintar = (ahora: number) => {
    cuadro = requestAnimationFrame(pintar);
    const paso = ultimo ? ahora - ultimo : 16;
    ultimo = ahora;
    if (paso < 250) viento.value = tiempo += paso / 1000;
    const { arriba } = lienzo.colocar(ahora), quieto = lienzo.quieto(ahora);
    if (!lienzo.toca(ahora)) return;
    const y = -(arriba + alto / 2) * k;
    camara.position.set(puntero.x * 2.2, y - puntero.y * 1.2, DISTANCIA);
    camara.lookAt(0, y, 0);
    luces.seguir(y);
    const recorrido = largo > alto ? arriba / (largo - alto) : 0;
    luces.hora(marco.dataset.hora ? Number(marco.dataset.hora) : nocheEn(recorrido));

    // Se construye de una en una y solo con la página quieta: mientras tanto se ve su fotografía
    let hueco = quieto && !preparando && --espera < 0;
    for (const h of huecos) {
      const cerca = Math.abs(h.y - y) < alto * k * 0.5 + h.ancho * k;
      h.raiz.visible = cerca && !!h.isla;
      const proxima = cerca || (h.y - y > -alto * k * 2.6 && h.y - y < alto * k);
      // El relieve del Fuji se descarga aparte; si falla, se queda la fotografía
      if (h.id === 'el-paso' && proxima && !fujiListo()) { cargarFuji().catch(() => {}); continue; }
      if (!h.isla && hueco && proxima) {
        hueco = false;
        const isla = (h.isla = constructores[h.id]());
        if (h.el.dataset.gesto) isla.gesto?.(h.el.dataset.gesto as Gesto);
        void estrenar(isla, h.raiz, async () => { await respiro(); isla.unir(); await respiro(); await asentar(render, isla.grupo, h.id === 'portada' ? RADIO + 0.35 : RADIO); }, () => { h.nace = tiempo; h.el.classList.add('lista'); });
      }
      if (!h.raiz.visible || h.nace < 0) continue;
      // Empieza quieta, igual que su fotografía, y poco a poco coge vaivén
      const suave = Math.min(1, (tiempo - h.nace) / 2);
      h.giro += (h.meta - h.giro) * 0.09;
      h.isla!.grupo.rotation.y = h.vuelta + h.giro + Math.sin(tiempo * 0.35 + h.y) * (h.id === 'inicio' ? 0.045 : 0.13) * suave + (h.encima ? puntero.x * 0.9 : 0);
      const s = h.raiz.scale.x, meta = escalaDe(h.id, h.ancho) * k * (h.encima && h.el.dataset.girar === undefined ? 1.06 : 1);
      h.raiz.scale.setScalar(s + (meta - s) * 0.12);
      h.raiz.position.y = h.y + Math.sin(tiempo * 0.8 + h.x) * 5 * k * suave;
      h.isla!.animar(tiempo);
    }
    for (const a of adornos) {
      // En pantallas estrechas el texto ocupa todo el ancho: arriba no flota nada
      a.raiz.visible = !(ancho < 832 && a.zona !== 'alba' && a.zona !== 'noche' && a.y < 0.3) && Math.abs(a.base.y - y) < alto * k * (ALCANCE + 0.12) * ((DISTANCIA - a.z) / DISTANCIA) + a.raiz.scale.x * a.medio;
      if (!a.raiz.visible) continue;
      if (!a.pieza) {
        if (!hueco) continue;
        a.pieza = a.crear();
        a.pieza.grupo.traverse((o) => { o.castShadow = o.receiveShadow = false; });
        void estrenar(a.pieza, a.raiz);
        hueco = false;
      }
      a.raiz.position.copy(a.base);
      a.pieza.animar?.(tiempo, a.raiz);
    }
    for (const l of losas) {
      q.setFromAxisAngle(eje, l.a);
      m4.compose(uno.copy(l.p).setY(l.p.y + Math.sin(tiempo * 1.6 - l.n * 0.35) * 2.5 * k), q, talla.set(20 * k, 24 * k, 24 * k));
      piedras.setMatrixAt(l.n, m4);
    }
    piedras.instanceMatrix.needsUpdate = true;
    if (--sombra < 0) { render.shadowMap.needsUpdate = true; sombra = ligero ? 2 : 1; }
    render.render(escena, camara);

    // Si no va fluido, primero baja la nitidez, después quita sombras y al final deja las imágenes
    vigila(paso, !preparando && espera < 0);
  };
  const ajustar = () => {
    cancelAnimationFrame(cuadro);
    ultimo = 0;
    if (visible && !document.hidden && !signal.aborted) cuadro = requestAnimationFrame(pintar);
  };
  const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; ajustar(); });
  vista.observe(marco);
  document.addEventListener('visibilitychange', ajustar, { signal });
  canvas.addEventListener('webglcontextlost', () => { desmontar(); alFallar(); }, { signal });

  function desmontar() {
    fin.abort();
    cancelAnimationFrame(cuadro);
    observador.disconnect();
    vista.disconnect();
    lienzo.quitar();
    for (const h of huecos) h.el.classList.remove('lista');
    render.dispose();
  }
  ajustar();
  return desmontar;
}

/** Foto de una isla con fondo transparente. La usa scripts/imagenes.mjs para la versión sin 3D. */
export async function fotografiar(id: string, lado: number, noche: number, giro = 0, gesto?: Gesto): Promise<string> {
  await letrasListas();
  const canvas = document.createElement('canvas');
  const render = crearRender(canvas, { preserveDrawingBuffer: true });
  render.setSize(lado, lado, false);
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(CAMPO, 1, 1, 90);
  const luces = montarLuces(escena, render);
  const k = (2 * DISTANCIA * Math.tan(THREE.MathUtils.degToRad(CAMPO / 2))) / lado;
  if (id === 'el-paso') await cargarFuji();
  viento.value = 1.2;
  const isla = constructores[id]();
  isla.unir();
  if (gesto) isla.gesto?.(gesto);
  isla.animar(1.2);
  if (!/^yo-/.test(id)) await asentar(render, isla.grupo, id === 'portada' ? RADIO + 0.35 : /tia|abuela|ana/.test(id) ? 2.2 : /puente|palillos/.test(id) ? 3.7 : RADIO);
  isla.grupo.rotation.y = GIRO[id] ?? giro;
  const raiz = new THREE.Group();
  raiz.rotation.x = INCLINACION;
  raiz.scale.setScalar(escalaDe(id, lado) * k);
  raiz.position.y = (0.5 - SUELO) * lado * k;
  raiz.add(isla.grupo);
  escena.add(raiz);
  camara.position.z = DISTANCIA;
  luces.seguir(0); luces.hora(noche);
  render.render(escena, camara);
  const url = canvas.toDataURL('image/webp', 0.9);
  const info = render.info.render;
  console.info(`${id}: ${info.calls} llamadas, ${info.triangles} triángulos`);
  render.dispose(); render.forceContextLoss();
  return url;
}
