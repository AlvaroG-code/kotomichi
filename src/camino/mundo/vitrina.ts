/**
 * Segundo lienzo de la portada: las letras que crecen y los personajes de las viñetas.
 * Va por encima del HTML, sin recoger el ratón, y pinta cada cosa en su hueco [data-figura].
 * El ritmo lo marca animar.ts con eventos: así texto y 3D van a la vez.
 */
import { ligero } from './equipo';
import * as THREE from 'three';
import { crearRender, montarLuces } from './escena';
import { abuela, ana, cuenco, parPalillos, peana, tia, type Personaje } from './figuras';
import { agua } from './islas';
import { C, caja, cerezo, fundir, grupo, letra, persona, pino, plastico, prado, puente } from './piezas';
import { sembrar, viento } from './hierba';
import { crearLienzo, nitidez, vigilar } from './lienzo';

const DISTANCIA = 40, CAMPO = 28, INCLINACION = 0.38;

/** Lo que cuenta animar.ts en cada sílaba o palabra que suena. */
export interface Mora { i: number; n: number; alta?: boolean; larga?: boolean; final?: boolean }

/** Muelle: va hacia su meta, se pasa un poco y vuelve. */
class Muelle {
  meta: number; v = 0;
  constructor(public x: number, private k = 170, private roce = 15) { this.meta = x; }
  paso(dt: number) { this.v += ((this.meta - this.x) * this.k - this.v * this.roce) * dt; return (this.x += this.v * dt); }
}
/** Salto con anticipo y aplastado al caer. Devuelve altura y estirado según el tiempo pasado. */
function salto(t: number, alto: number, dura = 0.52): [number, number] {
  const u = t / dura;
  if (u < 0 || u > 1.5) return [0, 1];
  if (u < 0.16) return [0, 1 - Math.sin((u / 0.16) * Math.PI) * 0.16];
  if (u < 1) { const a = (u - 0.16) / 0.84; return [4 * alto * a * (1 - a), 1 + Math.abs(1 - 2 * a) * 0.09]; }
  return [0, 1 - Math.sin(((u - 1) / 0.5) * Math.PI) * 0.14];
}

interface Puntero { x: number; y: number }
interface Pieza {
  grupo: THREE.Group;
  /** Ancho real en unidades y cuánto baja la base por la inclinación. */
  ancho: number; base: number;
  /** Tamaño propio: las letras cambian de escala con cada paso. Devuelve píxeles por unidad y centro. */
  medida?: (w: number, h: number) => { px: number; x: number };
  mora?: (m: Mora) => void; paso?: (n: number) => void; toque?: () => void;
  animar: (t: number, dt: number, p: Puntero) => void;
}

function hacerPersonaje(p: Personaje, color: string, giro: number): Pieza {
  const g = new THREE.Group(), alto = new Muelle(1, 260, 13), boca = new Muelle(0.35, 420, 30), venia = new Muelle(0, 90, 15), ladeo = new Muelle(0, 120, 11), vuelta = new Muelle(-3.4, 38, 7.5);
  g.add(fundir(grupo(0, 0, 0, 0, 1, peana(color, 2.2))), p.grupo);
  vuelta.meta = giro;
  const base = p.grupo.scale.x;
  let brinco = -9, fuerza = 0.5, golpe = -9, ahora = 0, fin = -9, lado = 1;
  return {
    grupo: g, ancho: 4.4, base: 1.24,
    mora: (m) => {
      brinco = ahora; fuerza = p.baston ? 0.16 : 0.42; golpe = ahora; fin = ahora + (m.larga ? 0.62 : 0.17); boca.meta = m.larga ? 2.6 : 1.9;
      ladeo.meta = (lado = -lado) * 0.13; alto.meta = m.larga ? 1.17 : 1;
      if (m.larga) brinco = -9;
      if (m.final) { venia.meta = 0.72; fin = ahora + 0.85; brinco = -9; }
    },
    toque: () => { brinco = ahora; fuerza = 0.8; vuelta.meta += Math.PI * 2; },
    animar: (t, dt, puntero) => {
      ahora = t;
      if (t > fin) { boca.meta = 0.35; venia.meta = 0; alto.meta = 1; ladeo.meta = 0; }
      const [y, s] = salto(t - brinco, fuerza, 0.34), e = alto.paso(dt) * s * (1 + Math.sin(t * 2.3) * 0.008);
      p.grupo.position.y = y;
      p.grupo.scale.set(base / Math.sqrt(e), base * e, base / Math.sqrt(e));
      p.grupo.rotation.y = vuelta.paso(dt) + puntero.x * 0.35;
      p.cintura.rotation.x = venia.paso(dt);
      p.cabeza.rotation.set(-puntero.y * 0.22 + venia.x * 0.3, puntero.x * 0.55, ladeo.paso(dt) + Math.sin(t * 1.1) * 0.03);
      p.boca.scale.y = boca.paso(dt);
      p.ojos.scale.y = t % 3.7 < 0.13 ? 0.1 : 1;
      if (p.baston) { const u = (t - golpe) / 0.2; p.baston.position.y = u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.13 : 0; }
    },
  };
}

/** El dibujo sube y baja igual que la voz en cada mora. */
function conAltura(quieto: THREE.Object3D[], mover: (t: number, dt: number) => void, alzar?: () => void): Pieza {
  const g = new THREE.Group(), dentro = new THREE.Group(), y = new Muelle(0, 210, 14), vuelta = new Muelle(-2.6, 34, 7.5);
  dentro.add(...quieto); g.add(dentro);
  vuelta.meta = 0;
  let fin = -9, ahora = 0;
  return {
    grupo: g, ancho: 7.4, base: 1.8,
    mora: (m) => { y.meta = m.alta ? 1.15 : -0.12; fin = ahora + 0.42; if (m.i === 0) alzar?.(); },
    toque: () => { vuelta.meta += Math.PI * 2; },
    animar: (t, dt, p) => {
      ahora = t;
      if (t > fin) y.meta = 0;
      dentro.position.y = y.paso(dt) + Math.sin(t * 1.3 + g.position.x) * 0.06;
      dentro.rotation.set(0, vuelta.paso(dt) + p.x * 0.4 + Math.sin(t * 0.5) * 0.08, y.v * 0.012);
      mover(t, dt);
    },
  };
}
function hacerPuente(): Pieza {
  const paseante = fundir(persona(C.rosa, true, '#5a2b1f')), arco = grupo(0, 0.05, 0, -0.3, 1.75, fundir(grupo(0, 0, 0, 0, 1, puente())), paseante);
  paseante.scale.setScalar(0.62);
  const g = fundir(grupo(0, 0, 0, 0, 1, peana(C.hierba, 3.7), prado(3.7), agua(2.6, 0, 0), grupo(-2.6, 0, -1.5, 0, 1, cerezo()), grupo(2.7, 0, 1.3, 0, 0.8, pino())));
  return conAltura([g, arco], (t) => {
    const u = (t * 0.16) % 2, x = (u < 1 ? u : 2 - u) * 2.7 - 1.35;
    paseante.position.set(x, 0.12 + 0.86 * (1 - Math.abs(x / 1.7) ** 1.9) + Math.abs(Math.sin(t * 7)) * 0.05, 0);
    paseante.rotation.set(0, u < 1 ? 1.2 : -1.2, Math.sin(t * 7) * 0.06);
  });
}
function hacerPalillos(): Pieza {
  const palos = parPalillos(), mano = grupo(0, 0, 0, 0, 1, ...palos), bocado = grupo(0, 0, 0, 0, 1, fundir(grupo(0, 0, 0, 0, 1, ...[[0, 0, 0], [0.3, 0.05, 0.1], [0.1, 0.24, -0.1], [-0.2, 0.1, 0.12]].map(([x, y, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), plastico(C.blanco)); m.position.set(x, y, z); return m; }))));
  let desde = -9, ahora = 0;
  const z = palos.map((p) => p.position.z);
  return conAltura([fundir(grupo(0, 0, 0, 0, 1, peana(C.rosa, 3.7), ...cuenco())), mano, bocado], (t) => {
    ahora = t;
    // Se levantan, cogen un bocado, chocan dos veces y vuelven al borde
    const u = THREE.MathUtils.clamp((t - desde) / 2.1, 0, 1), alza = Math.sin(u * Math.PI) ** 0.7, choca = u > 0.3 && u < 0.7 ? Math.abs(Math.sin((u - 0.3) * Math.PI * 7.5)) : 0;
    mano.position.set(0, alza * 1.7, -alza * 0.5);
    mano.rotation.set(0, alza * 0.35, -alza * 0.3);
    palos.forEach((p, i) => { p.position.z = z[i] + (i ? 1 : -1) * choca * 0.16; });
    bocado.visible = u > 0.12 && u < 0.88;
    bocado.position.set(1.7, 2 + alza * 1.15, 0.8 - alza * 0.2);
    bocado.scale.setScalar(Math.min(1, alza * 1.4));
  }, () => { desde = ahora; });
}

const KANA = ['わ', 'た', 'し'];
/** わたし cae mora a mora, sube a lectura pequeña cuando nace 私, y al final el kanji se queda solo. */
function hacerPalabra(): Pieza {
  const frente = new THREE.MeshStandardMaterial({ color: C.blanco, roughness: 0.46 }), canto = new THREE.MeshStandardMaterial({ color: C.gunjo, roughness: 0.46 });
  const g = new THREE.Group(), tabla = caja(8, 0.4, 2, C.sol, 0, -0.42, 0, 0.18), ladeo = new Muelle(0, 150, 9), hundir = new Muelle(-3, 170, 13), ancho = new Muelle(0.2, 120, 14), gira = new Muelle(-0.25, 60, 11);
  const pieza = (l: THREE.Object3D) => { const caja = new THREE.Group(); caja.add(l); g.add(caja); return caja; };
  const letras = KANA.map((c, i) => ({ i, o: pieza(letra(c, 1, frente, canto)), x: new Muelle((i - 1) * 2.6, 120, 14), y: new Muelle(0, 110, 13), s: new Muelle(0.001, 150, 14), r: new Muelle(0, 60, 9), cae: 99, brinco: -9, fuerza: 1 }));
  const yo = { o: pieza(letra('私', 1, C.blanco, C.gunjo)), s: new Muelle(0.001, 120, 10), r: new Muelle(0, 45, 8.5), brinco: -9 };
  g.add(tabla);
  const N = 44, papelitos = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 5), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), N);
  papelitos.frustumCulled = false;
  const datos = Array.from({ length: N }, (_, i) => { papelitos.setColorAt(i, new THREE.Color([C.sol, C.blanco, C.menta, C.petalo][i % 4])); const a = i * 2.4, r = 2.2 + ((i * 37) % 10) * 0.28; return { x: Math.cos(a) * r, y: 6.5 + ((i * 53) % 10) * 0.55, z: Math.sin(a) * r * 0.7 }; });
  g.add(papelitos);
  let ahora = 0, estado = -1, fiesta = -9, ola = 1e9, mezcla = 0;
  const cola: { t: number; f: () => void }[] = [];
  const en = (s: number, f: () => void) => cola.push({ t: ahora + s, f });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const [f0, f1, c0, c1] = [C.blanco, C.sol, C.gunjo, C.tinta].map((c) => new THREE.Color(c));
  /** Tamaño que necesita cada paso, en unidades: ancho de la tabla, alto total. */
  const tallas = [[8, 3.9], [5.4, 6.3], [5.8, 5.9]], alto = new Muelle(3.9, 90, 17), largo = new Muelle(8, 90, 17);

  const paso = (n: number) => {
    if (n === estado) return;
    const antes = estado;
    estado = n; cola.length = 0; ola = ahora + 3;
    [largo.meta, alto.meta] = tallas[n];
    hundir.meta = 0; ancho.meta = tallas[n][0] / 8;
    if (n === 0) {
      yo.s.meta = 0.001; yo.r.meta += 2.5;
      letras.forEach((l) => { l.s.meta = 0.001; en((antes < 0 ? 0.35 : 0.25) + l.i * 0.17, () => { l.x.x = l.x.meta = (l.i - 1) * 2.6; l.y.x = l.y.meta = 0; l.s.x = l.s.meta = 2.75; l.r.x = -0.5; l.r.meta = 0; l.cae = ahora; }); });
    } else if (n === 1) {
      letras.forEach((l) => en(l.i * 0.1, () => { l.cae = -9; l.x.meta = (l.i - 1) * 1.3; l.y.meta = 4.25; l.s.meta = 1.05; l.r.meta = Math.round(l.r.meta / (Math.PI * 2) + 1) * Math.PI * 2; }));
      en(antes === 2 ? 0 : 0.28, () => { yo.s.meta = 4; if (antes !== 2) { yo.r.x = -4; yo.r.meta = 0; fiesta = ahora; ladeo.v += 1.1; } });
    } else {
      letras.forEach((l) => en(l.i * 0.1, () => { l.cae = -9; l.y.meta = 6.2; l.s.meta = 0.001; l.r.meta += 4; }));
      en(0.3, () => { yo.s.meta = 5; yo.r.meta = Math.round(yo.r.meta / (Math.PI * 2) + 1) * Math.PI * 2; yo.brinco = ahora; fiesta = ahora + 0.1; });
    }
  };
  return {
    grupo: g, ancho: 8, base: 0.8, paso,
    medida: (w, h) => { const px = Math.min(h / alto.x, w / (largo.x + 0.9)); return { px, x: (px * (largo.x + 0.7)) / 2 }; },
    toque: () => { letras.forEach((l) => en(l.i * 0.1, () => { l.brinco = ahora; l.fuerza = 1.1; if (estado === 0) l.r.meta += Math.PI * 2; })); if (estado > 0) { yo.brinco = ahora; yo.r.meta += Math.PI * 2; } },
    animar: (t, dt, p) => {
      ahora = t;
      for (let i = cola.length - 1; i >= 0; i--) if (cola[i].t <= t) cola.splice(i, 1)[0].f();
      // Cada tres segundos, una ola: un salto por mora, al ritmo en que se dice
      if (t > ola) { ola = t + 3; if (estado === 2) yo.brinco = t; else letras.forEach((l) => en(l.i * 0.19, () => { l.brinco = ahora; l.fuerza = estado ? 0.35 : 0.75; })); }
      alto.paso(dt); largo.paso(dt);
      g.rotation.set(0, gira.paso(dt), ladeo.paso(dt) * 0.4);
      gira.meta = -0.22 + p.x * 0.45 + Math.sin(t * 0.6) * 0.07;
      tabla.scale.x = ancho.paso(dt); tabla.position.y = -0.22 + hundir.paso(dt);
      mezcla += ((estado === 0 ? 0 : 1) - mezcla) * Math.min(1, dt * 7);
      frente.color.lerpColors(f0, f1, mezcla); canto.color.lerpColors(c0, c1, mezcla);
      for (const l of letras) {
        const caida = t - l.cae, cayendo = caida >= 0 && caida < 0.4;
        if (caida >= 0.4 && l.cae > 0 && l.cae < 99) { l.cae = -9; l.brinco = t - 0.52 * 1.0; ladeo.v += (l.i - 1) * -1.6 || 0.5; hundir.v -= 3.4; }
        const [dy, s] = salto(t - l.brinco, l.fuerza), x = l.x.paso(dt), y = l.y.paso(dt), z = Math.max(0.001, l.s.paso(dt));
        l.o.position.set(x, y + dy + (cayendo ? 9 * (1 - (caida / 0.4) ** 2) : 0) + (estado === 0 ? hundir.x : Math.sin(t * 2 + l.i) * 0.05), 0);
        l.o.scale.set(z / Math.sqrt(s), z * s, z);
        l.o.rotation.set(0, l.r.paso(dt) + p.x * 0.3, Math.sin(t * 1.7 + l.i * 1.4) * 0.03);
        l.o.visible = z > 0.02;
      }
      const [dy, s] = salto(t - yo.brinco, 0.6, 0.6), z = Math.max(0.001, yo.s.paso(dt));
      yo.o.position.y = dy; yo.o.scale.set(z / Math.sqrt(s), z * s, z); yo.o.rotation.set(0, yo.r.paso(dt) + p.x * 0.3, Math.sin(t * 1.3) * 0.02); yo.o.visible = z > 0.02;
      const u = t - fiesta;
      papelitos.visible = u > 0 && u < 1.9;
      if (papelitos.visible) {
        datos.forEach((d, i) => { const v = Math.max(0.001, 1 - (u / 1.9) ** 3); m4.compose(p3.set(d.x * u * 1.5, 1 + d.y * u - 5.2 * u * u, d.z * u + 0.8), q.setFromEuler(e.set(u * 7 + i, u * 5 + i * 2, i)), s3.set(v, v, v)); papelitos.setMatrixAt(i, m4); });
        papelitos.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

const crear: Record<string, () => Pieza> = {
  yo: hacerPalabra, tia: () => hacerPersonaje(tia(), C.sol, 0.15), abuela: () => hacerPersonaje(abuela(), C.menta, -0.15), ana: () => hacerPersonaje(ana(), C.rosa, 0.1), puente: hacerPuente, palillos: hacerPalillos,
};

export async function montarVitrina(marco: HTMLElement, canvas: HTMLCanvasElement, alFallar: () => void) {
  const render = crearRender(canvas), escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(CAMPO, 1, 1, 90), luces = montarLuces(escena, render);
  luces.hora(0);
  const fin = new AbortController(), { signal } = fin, tan = Math.tan(THREE.MathUtils.degToRad(CAMPO / 2));
  const puntero = { x: 0.5, y: 0.5 }, cursor = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { puntero.x = e.clientX / innerWidth; puntero.y = e.clientY / innerHeight; }, { signal, passive: true });

  const huecos = [...marco.querySelectorAll<HTMLElement>('[data-figura]')].map((el) => ({ el, raiz: new THREE.Group(), pieza: undefined as Pieza | undefined, lista: false, entra: new Muelle(0.001, 130, 12) }));
  for (const h of huecos) {
    h.raiz.rotation.order = 'YXZ';
    escena.add(h.raiz);
    h.el.addEventListener('mora', (e) => h.pieza?.mora?.((e as CustomEvent<Mora>).detail), { signal });
    h.el.addEventListener('click', () => h.pieza?.toque?.(), { signal });
  }
  let ancho = 0, alto = 0, densidad = nitidez(), preparando = false, cuadro = 0, ultimo = 0, tiempo = 0, visible = true, sombra = 0;
  const papel = crearLienzo(marco, canvas, render, camara);
  const medir = () => {
    if (!papel.medir(densidad)) return;
    ancho = canvas.clientWidth; alto = ancho / camara.aspect;
  };
  const observador = new ResizeObserver(medir);
  observador.observe(ligero ? marco : canvas); medir();
  render.shadowMap.autoUpdate = false;
  const vigila = vigilar(marco, [() => { densidad = ligero ? 1.1 : 1; medir(); }], () => { desmontar(); alFallar(); });
  camara.position.z = DISTANCIA;
  luces.seguir(0);

  const pintar = (ahora: number) => {
    cuadro = requestAnimationFrame(pintar);
    const ms = ultimo ? ahora - ultimo : 16, dt = Math.min(ms / 1000, 0.05);
    ultimo = ahora; viento.value = tiempo += dt;
    if (!alto) return;
    const k = (2 * DISTANCIA * tan) / alto, { techo, izquierda } = papel.colocar(ahora), quieto = papel.quieto(ahora), lienzo = { top: techo, bottom: techo + alto, left: izquierda };
    let creada = false;
    for (const h of huecos) {
      const r = h.el.getBoundingClientRect(), cerca = r.bottom > lienzo.top - 250 && r.top < lienzo.bottom + 250;
      if (!h.pieza) {
        if (preparando || creada || !cerca || !quieto) continue;
        const pieza = (h.pieza = crear[h.el.dataset.figura!]());
        creada = preparando = true;
        sembrar(render, pieza.grupo).then(() => render.compileAsync(pieza.grupo, camara, escena)).catch(() => {}).then(() => { preparando = false; if (signal.aborted) return; h.raiz.add(pieza.grupo); h.lista = true; sombra = 0; h.el.classList.add('lista'); });
      }
      h.raiz.visible = cerca && h.lista;
      if (!h.raiz.visible) continue;
      const pieza = h.pieza, dentro = h.el.dataset.dentro !== undefined;
      if (dentro && pieza.paso) pieza.paso(Number(h.el.dataset.paso ?? 0));
      cursor.x = THREE.MathUtils.clamp((puntero.x * innerWidth - (r.left + r.width / 2)) / innerWidth, -1, 1);
      cursor.y = THREE.MathUtils.clamp((r.top + r.height / 2 - puntero.y * innerHeight) / innerHeight, -1, 1);
      if (dentro) pieza.animar(tiempo, dt, cursor);
      const m = pieza.medida?.(r.width, r.height), px = m ? m.px : Math.min(r.width / pieza.ancho, 200);
      h.entra.meta = dentro ? 1 : 0.001;
      const e = pieza.paso ? (dentro ? 1 : 0.001) : Math.max(0.001, h.entra.paso(dt));
      h.raiz.position.set((r.left - lienzo.left + (m ? m.x : r.width / 2) - ancho / 2) * k, (alto / 2 - (r.bottom - lienzo.top) + pieza.base * px) * k, 0);
      // Cada pieza mira a la cámara: así su base no se tuerce en los lados de la pantalla
      h.raiz.rotation.set(INCLINACION + Math.atan2(h.raiz.position.y, DISTANCIA), -Math.atan2(h.raiz.position.x, DISTANCIA), 0);
      h.raiz.scale.setScalar(px * k * e);
    }
    if (--sombra < 0) { render.shadowMap.needsUpdate = true; sombra = 1; }
    render.render(escena, camara);
    vigila(ms, !creada && !preparando);
  };
  const ajustar = () => { cancelAnimationFrame(cuadro); ultimo = 0; if (visible && !document.hidden && !signal.aborted) cuadro = requestAnimationFrame(pintar); };
  const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; ajustar(); }, { rootMargin: '250px' });
  vista.observe(marco);
  document.addEventListener('visibilitychange', ajustar, { signal });
  canvas.addEventListener('webglcontextlost', () => { desmontar(); alFallar(); }, { signal });
  function desmontar() {
    fin.abort(); cancelAnimationFrame(cuadro); observador.disconnect(); vista.disconnect();
    for (const h of huecos) h.el.classList.remove('lista');
    papel.quitar();
    render.dispose();
  }
  ajustar();
}
