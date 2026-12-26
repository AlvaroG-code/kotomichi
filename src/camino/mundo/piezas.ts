/** Piezas sueltas del mundo en 3D. Todo está modelado aquí con formas básicas: no hay modelos de terceros. */
import * as THREE from 'three';
import { GLIFOS } from '../glifos';
import { acabar, tipoDe, type Tipo } from './acabados';
import { A_MANO, ligero, lona } from './equipo';

export const C = {
  tinta: '#17123d', noche: '#241c63', gunjo: '#3b2fe0', cielo: '#6fb7ff', menta: '#17c3b2', hierba: '#4fcf8e', pino: '#128a68',
  sol: '#ffc71f', shu: '#f2452d', rosa: '#ff5c9e', petalo: '#ff9dc4', blanco: '#ffffff', acera: '#d5d3f0', asfalto: '#4b4590',
  madera: '#8a4b38', piel: '#ffd0ae', crema: '#fff0d2',
} as const;

/** Lo que comparten los materiales que pueden unirse en una sola malla. */
interface Familia { tipo?: Tipo; rugosidad?: number; contacto?: boolean; hoja?: boolean; lisa?: boolean; tono?: THREE.Color }
const materiales = new Map<string, THREE.Material>();
/** Material de cada color, con su acabado. Se comparte para poder unir las mallas. */
export function plastico(color: string, rugosidad?: number, contacto = false, tipo?: Tipo): THREE.Material {
  const clave = `p${color}${rugosidad}${contacto}${tipo}`;
  if (!materiales.has(clave)) {
    const m = acabar(new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }), color, rugosidad, contacto, tipo);
    // Las hojas sueltas no dan ni reciben sombra: de eso se encarga el bulto de la copa, y así no se motean
    m.userData.hoja = ['#2aa57c', '#ffc0d9', '#ffdcea', '#128a68', '#2f9f6c', '#7fe0ae'].includes(color);
    m.userData.familia = { tipo: tipo ?? tipoDe(color), rugosidad, contacto, hoja: m.userData.hoja, tono: m.color } satisfies Familia;
    materiales.set(clave, m);
  }
  return materiales.get(clave)!;
}
/** El mismo color con otro acabado: fachada, teja, roca o tela. */
export const de = (tipo: Tipo, color: string) => plastico(color, undefined, false, tipo);
export const oscuro = (c: string, v = 0.5) => `#${new THREE.Color(c).multiplyScalar(v).getHexString()}`;
/** Cristal: refleja lo de fuera y deja ver algo de la luz de dentro. */
export function vidrio(color: string): THREE.Material {
  const clave = `v${color}`;
  if (!materiales.has(clave)) materiales.set(clave, new THREE.MeshStandardMaterial({ color: oscuro(color, 0.55), emissive: color, emissiveIntensity: 0.62, roughness: 0.1, metalness: 0.1, envMapIntensity: 1.7 }));
  return materiales.get(clave)!;
}
/** Material que emite luz propia: ventanas, faroles y neones. */
export function luz(color: string): THREE.Material {
  const clave = `l${color}`;
  if (!materiales.has(clave)) {
    const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    m.userData.familia = { lisa: true, tono: m.color } satisfies Familia;
    materiales.set(clave, m);
  }
  return materiales.get(clave)!;
}

const poner = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
  const malla = new THREE.Mesh(geo, m);
  malla.position.set(x, y, z);
  malla.castShadow = malla.receiveShadow = !(m instanceof THREE.MeshBasicMaterial);
  return malla;
};
const aMat = (c: string | THREE.Material) => (typeof c === 'string' ? plastico(c) : c);
type Color = string | THREE.Material;

/** Las formas repetidas (ventanas, pilares, copas) se calculan una sola vez. */
const formas = new Map<string, THREE.BufferGeometry>();
const forma = (clave: string, crear: () => THREE.BufferGeometry) => {
  if (!formas.has(clave)) formas.set(clave, crear());
  return formas.get(clave)!;
};

/** Caja con los bordes redondeados. Comparte vértices entre triángulos, así ocupa cinco veces menos que la de Three.js. */
export function redonda(w: number, h: number, d: number, tramos: number, r: number) {
  const n = tramos * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, v = new THREE.Vector3(), medio = 0.5 / n;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.sign(x), b = Math.sign(y), c = Math.sign(z);
    v.set(x - a * medio, y - b * medio, z - c * medio).normalize();
    p.setXYZ(i, (w / 2 - r) * a + v.x * r, (h / 2 - r) * b + v.y * r, (d / 2 - r) * c + v.z * r); q.setXYZ(i, v.x, v.y, v.z);
  }
  g.clearGroups();
  return g;
}
/** Las cajas y cilindros se colocan por su base, para ir apilando. */
export const caja = (w: number, h: number, d: number, c: Color, x = 0, y = 0, z = 0, r = 0.06) =>
  poner(forma(`c${w},${h},${d},${r}`, () => (r <= 0.02 || Math.min(w, h, d) < 0.05 ? new THREE.BoxGeometry(w, h, d) : redonda(w, h, d, Math.max(w, h, d) > 0.7 ? (ligero ? 3 : 4) : 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)))), aMat(c), x, y + h / 2, z);
/** Cilindro con los bordes rebajados: un canto vivo delata que está hecho por ordenador. */
function cilindro(a: number, b: number, h: number, lados: number) {
  const mayor = Math.max(a, b);
  if (lados < 8 || mayor < 0.07 || h < 0.06) return new THREE.CylinderGeometry(a, b, h, mayor < 0.12 ? Math.min(lados, 14) : lados);
  const perfil: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)];
  for (const [r, signo] of [[b, -1], [a, 1]] as const) {
    const c = Math.min(0.05, r * 0.35, h * 0.25), arco = [0, 0.25, 0.5, 0.75, 1].map((v) => { const g = (v * Math.PI) / 2; return new THREE.Vector2(Math.max(0, r - c + Math.sin(g) * c), signo * (h / 2 - c + Math.cos(g) * c)); });
    perfil.push(...(signo < 0 ? arco : arco.reverse()));
  }
  perfil.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(perfil, mayor < 0.12 ? 16 : Math.max(lados, 36));
}
export const cil = (arriba: number, abajo: number, h: number, c: Color, x = 0, y = 0, z = 0, lados = 28) =>
  poner(forma(`k${arriba},${abajo},${h},${lados}`, () => cilindro(arriba, abajo, h, lados)), aMat(c), x, y + h / 2, z);
export const bola = (r: number, c: Color, x = 0, y = 0, z = 0) => poner(forma(`b${r}`, () => (r < 0.1 ? new THREE.SphereGeometry(r, 16, 12) : new THREE.SphereGeometry(r, 36, 24))), aMat(c), x, y, z);
export const aro = (r: number, grosor: number, c: Color, x = 0, y = 0, z = 0, arco = Math.PI * 2) =>
  poner(forma(`a${r},${grosor},${arco}`, () => new THREE.TorusGeometry(r, grosor, r < 0.5 ? 8 : 12, r < 0.5 ? 32 : r > 2 ? 128 : 64, arco)), aMat(c), x, y, z);
export const torno = (perfil: [number, number][], c: Color, desde = 0, arco = Math.PI * 2) =>
  poner(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 96, desde, arco), aMat(c), 0, 0, 0);
export const tubo = (puntos: [number, number, number][], r: number, c: Color) =>
  poner(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), puntos.length > 8 ? 40 : 24, r, r < 0.06 ? 8 : 14), aMat(c), 0, 0, 0);

export function grupo(x: number, y: number, z: number, giro: number, escala: number, ...hijos: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = giro;
  g.scale.setScalar(escala);
  if (hijos.length) g.add(...hijos);
  return g;
}

/** Tejado japonés: cae en curva, levanta las esquinas y lleva filas de tejas. */
export function tejado(w: number, d: number, h: number, c: Color, y: number, cumbrera = 0.15, alza = 0.22, filas = 8) {
  const n = Math.max(32, filas * 6), m = 9, pos: number[] = [], indice: number[] = [];
  const lados = n * 4;
  for (let j = 0; j <= m; j++) {
    const v = j / m;
    for (let i = 0; i <= lados; i++) {
      const lado = Math.floor(i / n) % 4, s = ((i % n) / n) * 2 - 1;
      const [px, pz] = [[s, 1], [1, -s], [-s, -1], [-1, s]][lado];
      pos.push(
        px * ((w / 2) * (1 - v) + ((w * cumbrera) / 2) * v),
        h * v ** 1.45 + alza * Math.abs(px * pz) ** 4 * (1 - v) ** 2 + 0.035 * Math.abs(Math.cos((i / n) * Math.PI * filas)) * (1 - v * 0.7),
        pz * (d / 2) * (1 - v * 0.96),
      );
      if (j < m && i < lados) {
        const a = j * (lados + 1) + i, b = a + lados + 1;
        indice.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geo.setIndex(indice);
  geo.computeVertexNormals();
  const tono = typeof c === 'string' ? c : C.gunjo, canto = oscuro(tono);
  const lima = (sx: number, sz: number) => tubo([0, 0.25, 0.5, 0.75, 1].map((v): [number, number, number] => [sx * ((w / 2) * (1 - v) + ((w * cumbrera) / 2) * v), h * v ** 1.45 + alza * (1 - v) ** 2 + 0.05, (sz * (d / 2)) * (1 - v * 0.96)]), Math.min(0.05, w * 0.022), canto);
  const cuantas = Math.max(3, Math.round(w / 0.32)), viga = Array.from({ length: cuantas }, (_, i) => (i / (cuantas - 1) - 0.5) * w * 0.84);
  return grupo(0, y, 0, 0, 1, poner(geo, typeof c === 'string' ? de('teja', c) : c, 0, 0, 0), lima(1, 1), lima(-1, 1), lima(1, -1), lima(-1, -1), caja(w * 0.8, 0.09, d * 0.8, C.crema, 0, -0.06, 0),
    ...viga.map((x) => caja(0.05, 0.05, d * 0.95, C.madera, x, -0.02, 0, 0.01)));
}

export const torii = (e = 1, c: string = C.shu) =>
  grupo(0, 0, 0, 0, e,
    cil(0.13, 0.16, 2.5, c, -1, 0, 0), cil(0.13, 0.16, 2.5, c, 1, 0, 0),
    cil(0.2, 0.22, 0.25, C.tinta, -1, 0, 0), cil(0.2, 0.22, 0.25, C.tinta, 1, 0, 0),
    caja(0.62, 0.1, 0.62, C.acera, -1, 0, 0), caja(0.62, 0.1, 0.62, C.acera, 1, 0, 0),
    caja(2.5, 0.17, 0.17, c, 0, 1.85, 0), ...[-1.16, 1.16].map((x) => caja(0.07, 0.24, 0.24, oscuro(c, 0.6), x, 1.82, 0, 0.02)), caja(0.26, 0.46, 0.1, C.tinta, 0, 2, 0.03), caja(0.18, 0.38, 0.12, C.sol, 0, 2.04, 0.03, 0.02),
    tubo([[-0.9, 1.82, 0.14], [-0.45, 1.68, 0.17], [0, 1.63, 0.18], [0.45, 1.68, 0.17], [0.9, 1.82, 0.14]], 0.045, '#f0c26a'),
    ...[-0.5, 0, 0.5].flatMap((x) => [0, 1, 2].map((i) => { const p = caja(0.09, 0.1, 0.01, C.blanco, x + (i % 2 ? 0.035 : -0.01), 1.5 - Math.abs(x) * -0.12 - i * 0.085, 0.19, 0.005); p.rotation.z = i % 2 ? 0.3 : -0.3; return p; })),
    tubo([[-1.75, 2.72, 0], [-0.9, 2.55, 0], [0, 2.5, 0], [0.9, 2.55, 0], [1.75, 2.72, 0]], 0.15, c),
    tubo([[-1.85, 2.94, 0], [-0.9, 2.75, 0], [0, 2.7, 0], [0.9, 2.75, 0], [1.85, 2.94, 0]], 0.11, C.tinta));

export function pagoda(pisos = 4) {
  const g = grupo(0, 0, 0, 0, 1, caja(2.1, 0.1, 2.1, C.acera), caja(1.8, 0.14, 1.8, C.acera, 0, 0.1, 0), caja(0.7, 0.08, 0.4, C.acera, 0, 0, 1.15), caja(0.6, 0.17, 0.25, C.acera, 0, 0, 1.02));
  let y = 0.22;
  for (let i = 0; i < pisos; i++) {
    const w = 1.35 - i * 0.17, m = w / 2;
    g.add(caja(w, 0.62, w, C.crema, 0, y, 0, 0.02), caja(w + 0.34, 0.05, w + 0.34, C.madera, 0, y, 0, 0.01), caja(w + 0.12, 0.08, w + 0.12, oscuro(C.shu, 0.7), 0, y + 0.52, 0, 0.01));
    for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0]] as const) {
      const cara = grupo(dx * m, y, dz * m, Math.atan2(dx, dz), 1, caja(w * 0.34, 0.42, 0.04, vidrio(C.sol), 0, 0.07, 0, 0.01), caja(w * 0.4, 0.04, 0.07, C.shu, 0, 0.48, 0, 0.01), ...[-0.17, 0, 0.17].map((x) => caja(0.022, 0.42, 0.06, C.madera, x * w, 0.07, 0.01, 0.005)), caja(w * 0.34, 0.022, 0.06, C.madera, 0, 0.27, 0.01, 0.005));
      // Barandilla del balcón
      cara.add(caja(w + 0.34, 0.025, 0.025, C.shu, 0, 0.2, 0.16, 0.005), caja(w + 0.34, 0.02, 0.02, C.shu, 0, 0.12, 0.16, 0.005), ...Array.from({ length: 5 }, (_, k) => caja(0.03, 0.19, 0.03, C.shu, (k / 4 - 0.5) * (w + 0.32), 0.04, 0.16, 0.005)));
      g.add(cara);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(caja(0.1, 0.62, 0.1, C.shu, sx * m, y, sz * m, 0.02), caja(0.2, 0.06, 0.2, C.shu, sx * (m + 0.06), y + 0.56, sz * (m + 0.06), 0.01), cil(0.02, 0.045, 0.08, C.sol, sx * (m + 0.44), y + 0.66, sz * (m + 0.44)));
    g.add(tejado(w + 1.05, w + 1.05, i === pisos - 1 ? 0.75 : 0.42, C.gunjo, y + 0.62, 0.04));
    y += 0.92;
  }
  g.add(cil(0.1, 0.14, 0.12, C.sol, 0, y + 0.4, 0), cil(0.025, 0.04, 1.1, C.sol, 0, y + 0.25, 0), ...[0, 1, 2, 3, 4].map((k) => aro(0.13 - k * 0.015, 0.02, C.sol, 0, y + 0.66 + k * 0.1, 0).rotateX(Math.PI / 2)), bola(0.05, C.sol, 0, y + 1.36, 0));
  return g;
}

/** Puerta corredera de papel: marco y listones finos. */
export const shoji = (w: number, h: number, x: number, y: number, z: number) =>
  grupo(x, y, z, 0, 1, caja(w, h, 0.04, vidrio('#ffe39a'), 0, 0, 0, 0.01), ...[-0.5, -0.17, 0.17, 0.5].map((v) => caja(0.03, h, 0.06, C.madera, v * w, 0, 0.01, 0.005)), ...[0, 0.33, 0.66, 1].map((v) => caja(w + 0.03, 0.03, 0.06, C.madera, 0, v * (h - 0.03), 0.01, 0.005)));
export const casa = (tejas: string = C.gunjo, e = 1) =>
  grupo(0, 0, 0, 0, e,
    caja(2.1, 0.08, 1.75, C.acera), caja(2, 0.12, 1.65, C.madera, 0, 0.08, 0), caja(1.7, 0.95, 1.3, C.crema, 0, 0.18, 0, 0.02), caja(0.7, 0.07, 0.3, C.acera, -0.35, 0, 1),
    ...[-0.82, 0, 0.82].flatMap((x) => [caja(0.09, 0.95, 0.09, C.madera, x, 0.18, 0.65, 0.01), caja(0.09, 0.95, 0.09, C.madera, x, 0.18, -0.65, 0.01)]), caja(1.75, 0.08, 0.1, C.madera, 0, 1.03, 0.65, 0.01),
    shoji(0.66, 0.72, -0.41, 0.2, 0.66), shoji(0.5, 0.38, 0.41, 0.52, 0.66), tejado(2.6, 2.2, 0.95, tejas, 1.13, 0.5), caja(1.35, 0.14, 0.2, C.tinta, 0, 2.02, 0), ...[-0.68, 0.68].map((x) => caja(0.1, 0.24, 0.26, C.tinta, x, 2.02, 0)));

const azarDe = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** Una mata: por dentro un bulto irregular y por fuera hojas sueltas de dos tonos. */
function mata(r: number, dentro: string, hojas: string[], x: number, y: number, z: number, aplastar = 1, aguja = false) {
  const bulto = forma(`mata${r}${aguja}`, () => {
    const g = new THREE.IcosahedronGeometry(r * 0.9, 5), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const u = v.clone().normalize(), b = Math.sin(u.x * 7 + 1) * Math.sin(u.y * 8 + 2) * Math.sin(u.z * 7.5 + 3); v.multiplyScalar(1 + b * 0.11); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
    return g;
  });
  const total = Math.round((aguja ? 520 : 380) * Math.min(1, r / 0.5)), v = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
  const capa = (cual: number) => forma(`hojas${r}${aguja}${cual}`, () => {
    const pos: number[] = [], nor: number[] = [], uv: number[] = [];
    for (let i = cual; i < total; i += hojas.length) {
      const alto = 1 - (2 * (i + 0.5)) / total, a = i * 2.39996, s = Math.sqrt(1 - alto * alto), t = r * (aguja ? 0.2 : 0.17) * (0.75 + azarDe(i) * 0.6), q = azarDe(i + 90) * Math.PI * 2;
      v.set(Math.cos(a) * s, alto, Math.sin(a) * s);
      u.set(-v.z, 0.001, v.x).normalize().applyAxisAngle(v, q); w.crossVectors(v, u);
      const c = v.clone().multiplyScalar(r * (0.86 + azarDe(i + 7) * 0.08)), punta = u.clone().multiplyScalar(t).addScaledVector(v, t * (aguja ? 0.34 : 0.22)), ala = w.clone().multiplyScalar(t * (aguja ? 0.22 : 0.55)).addScaledVector(v, t * 0.12);
      const P = [c.clone(), c.clone().addScaledVector(punta, 0.55).add(ala), c.clone().add(punta), c.clone().addScaledVector(punta, 0.55).sub(ala)];
      const orden = u.crossVectors(P[1].clone().sub(P[0]), P[2].clone().sub(P[0])).dot(v) < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      for (const k of orden) { pos.push(P[k].x, P[k].y, P[k].z); nor.push(v.x, v.y, v.z); uv.push(0, 0); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return g;
  });
  const g = grupo(x, y, z, x * 3 + z, 1, poner(bulto, plastico(dentro), 0, 0, 0), ...hojas.map((c, i) => { const h = poner(capa(i), plastico(c), 0, 0, 0); h.castShadow = h.receiveShadow = false; return h; }));
  g.scale.y = aplastar;
  return g;
}

export function pino(e = 1) {
  const copa = (r: number, x: number, y: number, z: number) => mata(r, '#0e7256', [C.pino, '#2aa57c'], x, y, z, 0.5, true);
  return grupo(0, 0, 0, 0, e, tubo([[0, 0, 0], [0.18, 0.6, 0], [-0.1, 1.2, 0.05], [0.12, 1.9, 0]], 0.1, C.madera), tubo([[0.12, 0.7, 0], [0.3, 0.8, 0.05], [0.45, 0.9, 0.1]], 0.045, C.madera), tubo([[-0.08, 1.1, 0], [-0.3, 1.2, 0], [-0.5, 1.28, 0]], 0.045, C.madera),
    copa(0.55, 0.45, 0.95, 0.1), copa(0.6, -0.5, 1.35, 0), copa(0.5, 0.35, 1.7, -0.1), copa(0.42, 0.05, 2.1, 0));
}
export const cerezo = (e = 1) =>
  grupo(0, 0, 0, 0, e, tubo([[0, 0, 0], [0.08, 0.6, 0], [-0.08, 1.2, 0]], 0.13, C.madera), tubo([[0, 0.8, 0], [0.4, 1.3, 0.1], [0.7, 1.5, 0.1]], 0.07, C.madera), tubo([[0.04, 0.7, 0], [-0.3, 1.1, 0.05], [-0.6, 1.45, 0.05]], 0.06, C.madera),
    ...([[0.6, 0, 1.75, 0], [0.5, 0.65, 1.6, 0.1], [0.5, -0.6, 1.55, 0.05], [0.42, 0.25, 1.5, 0.45], [0.45, -0.2, 2.15, -0.1], [0.4, 0.4, 2.05, 0]] as const)
      .map(([r, x, y, z]) => mata(r, C.petalo, ['#ffc0d9', '#ffdcea'], x, y, z, 0.92)));

/** Textura de rótulo: el texto japonés pintado sobre un color. */
function texturaRotulo(texto: string, fondo: string, tinta: string, vertical: boolean) {
  const t = 128, n = [...texto].length;
  const lienzo = lona(vertical ? t : t * n + 40, vertical ? t * n + 40 : t);
  const p = lienzo.getContext('2d', A_MANO)!;
  p.fillStyle = fondo; p.fillRect(0, 0, lienzo.width, lienzo.height);
  p.strokeStyle = tinta; p.lineWidth = 7; p.strokeRect(10, 10, lienzo.width - 20, lienzo.height - 20);
  p.fillStyle = tinta; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `${t * 0.68}px "Dela Gothic One"`;
  [...texto].forEach((c, i) => p.fillText(c, vertical ? t / 2 : 20 + t * (i + 0.5), vertical ? 20 + t * (i + 0.54) : t * 0.54));
  const mapa = new THREE.CanvasTexture(lienzo);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.anisotropy = 8;
  return mapa;
}
export function rotulo(texto: string, fondo: string, tinta: string, alto: number, vertical = true) {
  const n = [...texto].length, largo = alto * (vertical ? 1 : (n * 128 + 40) / 128), corto = vertical ? (alto * 128) / (n * 128 + 40) : alto;
  const [w, h] = vertical ? [corto, largo] : [largo, corto];
  const cara = new THREE.MeshBasicMaterial({ map: texturaRotulo(texto, fondo, tinta, vertical), toneMapped: false });
  const plano = new THREE.PlaneGeometry(w, h), dorso = poner(plano, cara, 0, h / 2, -0.085);
  dorso.rotation.y = Math.PI;
  return grupo(0, 0, 0, 0, 1, caja(w + 0.08, h + 0.08, 0.16, C.tinta, 0, -0.04, 0, 0.03),
    poner(plano, cara, 0, h / 2, 0.085), dorso, resplandor(fondo, h * 1.5, 0, h / 2, 0.2));
}

let mancha: THREE.Texture | undefined;
const halos: THREE.SpriteMaterial[] = [];
/** Halo de luz alrededor de los neones. Solo se nota cuando cae la noche. */
export function resplandor(color: string, tam: number, x = 0, y = 0, z = 0) {
  if (!mancha) {
    const l = lona(128);
    const p = l.getContext('2d', A_MANO)!, g = p.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#fffc'); g.addColorStop(0.35, '#fff4'); g.addColorStop(1, '#fff0');
    p.fillStyle = g; p.fillRect(0, 0, 128, 128);
    mancha = new THREE.CanvasTexture(l);
  }
  const m = new THREE.SpriteMaterial({ map: mancha, color, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 });
  halos.push(m);
  const s = new THREE.Sprite(m);
  s.position.set(x, y, z); s.scale.setScalar(tam);
  return s;
}
/** 0 de día y 1 de noche. Lo consultan las piezas que encienden luces de verdad. */
export const ambiente = { noche: 0 };
export const encenderHalos = (noche: number) => { ambiente.noche = noche; for (const h of halos) h.opacity = 0.1 + noche * 0.5; };

export function edificio(w: number, h: number, d: number, pared: string, ventanas: string[] = [C.sol, '#fff3c4', C.rosa]) {
  const muro = de('pared', pared), canto = oscuro(pared === C.blanco ? C.acera : pared, 0.62);
  const g = grupo(0, 0, 0, 0, 1, caja(w, h, d, muro, 0, 0, 0, 0.03), caja(w + 0.06, 0.16, d + 0.06, C.asfalto, 0, 0, 0, 0.02));
  // Azotea: peto, depósito de agua con patas, salida de aire y antena
  for (const [x, z, a, b] of [[0, d / 2, w, 0.07], [0, -d / 2, w, 0.07], [w / 2, 0, 0.07, d], [-w / 2, 0, 0.07, d]]) g.add(caja(a + 0.07, 0.16, b + (b > 0.1 ? 0.07 : 0), canto, x, h - 0.02, z, 0.015));
  g.add(caja(w * 0.94, 0.03, d * 0.94, C.asfalto, 0, h, 0, 0.01), cil(0.15, 0.15, 0.28, C.blanco, w * 0.2, h + 0.16, -d * 0.1), cil(0.03, 0.16, 0.08, C.acera, w * 0.2, h + 0.44, -d * 0.1), ...[-0.1, 0.1].flatMap((a) => [-0.1, 0.1].map((b) => cil(0.015, 0.015, 0.16, C.tinta, w * 0.2 + a, h, -d * 0.1 + b, 6))),
    caja(0.28, 0.2, 0.24, C.acera, -w * 0.22, h + 0.02, 0.05, 0.02), ...[0, 1, 2].map((k) => caja(0.24, 0.015, 0.02, C.tinta, -w * 0.22, h + 0.07 + k * 0.045, 0.175, 0.005)), cil(0.012, 0.018, 0.62, C.tinta, -w * 0.36, h, -d * 0.3, 6), ...[0.36, 0.46, 0.56].map((v, k) => caja(0.26 - k * 0.06, 0.012, 0.012, C.tinta, -w * 0.36, h + v, -d * 0.3, 0.004)));
  const filas = Math.floor((h - 0.62) / 0.42);
  // Ventanas por los cuatro lados: las islas dan la vuelta entera. El lado 2 es el de atrás
  for (const [largo, lado] of [[w, 0], [d, 1], [d, -1], [w, 2]] as const) {
    const cols = Math.max(2, Math.floor(largo / 0.36)), hueco = (largo / cols) * 0.6;
    const fachada = grupo(lado === 2 ? 0 : (lado * w) / 2, 0, lado === 2 ? -d / 2 : lado ? 0 : d / 2, (lado * Math.PI) / 2, 1);
    for (let f = 0; f < filas; f++) {
      const y = 0.55 + f * 0.42;
      for (let c = 0; c < cols; c++) {
        const k = (f * 7 + c * 5 + f * c * 3 + (lado + 1) * 2) % 9, x = -largo / 2 + (largo / cols) * (c + 0.5);
        fachada.add(caja(hueco + 0.05, 0.3, 0.03, canto, x, y - 0.03, 0.002, 0.008), caja(hueco, 0.24, 0.03, k < 2 ? vidrio('#4a4490') : vidrio(ventanas[k % ventanas.length]), x, y, 0.008, 0.005), caja(0.015, 0.24, 0.035, canto, x, y, 0.012, 0.004), caja(hueco + 0.09, 0.025, 0.08, C.acera, x, y - 0.045, 0.025, 0.006));
        if (k === 5) fachada.add(caja(hueco * 0.62, 0.11, 0.12, C.blanco, x, y - 0.16, 0.07, 0.015), aro(0.035, 0.008, C.tinta, x, y - 0.105, 0.135));
      }
      if (f % 2) fachada.add(caja(largo + 0.03, 0.03, 0.05, canto, 0, y - 0.13, 0.01, 0.008));
    }
    if (!lado) fachada.add(caja(w * 0.3, 0.36, 0.05, vidrio('#fff3c4'), -w * 0.18, 0.02, 0.01, 0.01), caja(0.015, 0.36, 0.06, C.tinta, -w * 0.18, 0.02, 0.015, 0.004), caja(w * 0.44, 0.04, 0.24, C.shu, -w * 0.18, 0.4, 0.1, 0.01), caja(w * 0.26, 0.24, 0.05, vidrio(C.cielo), w * 0.24, 0.1, 0.01, 0.01));
    if (lado === 2) fachada.add(caja(w * 0.26, 0.38, 0.05, canto, w * 0.16, 0.02, 0.01, 0.01), caja(0.03, 0.03, 0.03, C.sol, w * 0.08, 0.2, 0.04, 0.005), caja(w * 0.3, 0.28, 0.16, C.acera, -w * 0.22, 0.02, 0.06, 0.02));
    g.add(fachada);
  }
  return g;
}

export const maquina = (c: string = C.shu) =>
  grupo(0, 0, 0, 0, 1, caja(0.56, 0.06, 0.42, C.tinta), caja(0.62, 1.12, 0.48, c, 0, 0.05, 0, 0.035), caja(0.56, 0.1, 0.03, C.blanco, 0, 1.04, 0.24, 0.01), caja(0.54, 0.52, 0.03, C.tinta, 0, 0.5, 0.235, 0.01), caja(0.49, 0.47, 0.03, vidrio('#e8fbff'), 0, 0.525, 0.243, 0.01),
    ...[0, 1].flatMap((f) => [caja(0.49, 0.015, 0.07, C.acera, 0, 0.55 + f * 0.23, 0.27, 0.004), ...[C.gunjo, C.sol, C.menta, C.rosa].flatMap((x, i) => [cil(0.036, 0.04, 0.12, x, -0.18 + i * 0.12, 0.565 + f * 0.23, 0.275, 12), cil(0.016, 0.03, 0.045, C.blanco, -0.18 + i * 0.12, 0.685 + f * 0.23, 0.275, 10)]), ...[-0.18, -0.06, 0.06, 0.18].map((x) => caja(0.05, 0.014, 0.012, luz(C.menta), x, 0.525 + f * 0.23, 0.305, 0.003))]),
    caja(0.34, 0.13, 0.03, C.tinta, -0.06, 0.17, 0.235, 0.01), caja(0.3, 0.03, 0.05, C.acera, -0.06, 0.28, 0.24, 0.006), caja(0.1, 0.16, 0.03, C.acera, 0.21, 0.3, 0.235, 0.01), caja(0.05, 0.012, 0.012, C.tinta, 0.21, 0.4, 0.255, 0.003), bola(0.014, luz(C.shu), 0.21, 0.35, 0.255));

export const farol = (e = 1, c: string = C.shu) => {
  const cuerpo = bola(0.3, luz(c), 0, 0, 0); cuerpo.scale.y = 1.2;
  return grupo(0, 0, 0, 0, e, cuerpo, cil(0.16, 0.16, 0.09, C.tinta, 0, 0.31, 0), cil(0.16, 0.16, 0.09, C.tinta, 0, -0.4, 0),
    ...[-0.18, 0, 0.18].map((y) => { const a = aro(0.3 - Math.abs(y) * 0.2, 0.012, C.tinta, 0, y, 0); a.rotation.x = Math.PI / 2; return a; }), resplandor(c, 1.5));
};

/** Brazo con su mano, del hombro a donde se le diga. */
export function brazo(ropa: string, lado: number, mano: [number, number, number] = [0.215, 0.4, 0.05], grueso = 0.045) {
  const [x, y, z] = mano, t = de('tela', ropa);
  return grupo(0, 0, 0, 0, 1, tubo([[lado * 0.125, 0.69, 0], [lado * (0.15 + x) * 0.54, (0.7 + y) / 2, z * 0.25 - 0.015], [lado * x, y, z]], grueso, t), aro(grueso * 0.95, 0.012, oscuro(ropa, 0.7), lado * x, y + 0.005, z).rotateX(Math.PI / 2), bola(0.04, C.piel, lado * x, y - 0.03, z), bola(grueso * 1.12, t, lado * 0.12, 0.69, 0));
}
/** Torso, falda o kimono: de abajo arriba y algo más plano que ancho. */
const cuerpo = (perfil: [number, number][], ropa: string) => { const t = torno(perfil, de('tela', ropa)); t.scale.z = 0.78; return t; };
/** Cabeza con cuello, orejas, nariz, cejas y pelo con flequillo. Los ojos y la boca van aparte. */
export function rostro(pelo: string, corto = false) {
  const m = plastico(pelo, 0.55), cara = bola(0.175, C.piel, 0, 0.93, 0); cara.scale.set(0.94, 1.08, 0.97);
  const casco = poner(new THREE.SphereGeometry(0.198, 36, 20, 0, Math.PI * 2, 0, Math.PI * (corto ? 0.5 : 0.56)), m, 0, 0.95, -0.018); casco.rotation.x = -0.42; casco.scale.y = 1.05;
  const mechon = (x: number, y: number, z: number, g: number, l: number) => { const b = bola(0.05, m, x, y, z); b.scale.set(0.85, l, 0.5); b.rotation.z = g; return b; };
  return [cara, cil(0.055, 0.07, 0.14, C.piel, 0, 0.7, 0), ...[-1, 1].flatMap((l) => [bola(0.034, C.piel, l * 0.165, 0.915, 0), caja(0.055, 0.011, 0.012, m, l * 0.066, 0.988, 0.158, 0.004)]), bola(0.019, '#f5b893', 0, 0.9, 0.172), casco,
    ...[-0.12, -0.075, -0.025, 0.03, 0.08, 0.125].map((x, i) => mechon(x, 1.035 - Math.abs(x) * 0.35, 0.148 - Math.abs(x) * 0.42, x * -2.2 + 0.25, 1 + (i % 2) * 0.25)), ...(corto ? [] : [-1, 1].map((l) => mechon(l * 0.165, 0.88, 0.03, l * 0.08, 2.1))), ...(corto ? [] : [mechon(0, 0.86, -0.12, 0, 2.4), mechon(-0.09, 0.87, -0.1, 0, 2.2), mechon(0.09, 0.87, -0.1, 0, 2.2)])];
}
export const ojo = (x: number) => { const o = bola(0.019, C.tinta, x, 0, 0.158); o.scale.set(0.9, 1.3, 0.6); return [o, bola(0.006, luz('#ffffff'), x + 0.006, 0.01, 0.17)]; };
export const cascos = () => [aro(0.205, 0.018, C.rosa, 0, 0.95, 0, Math.PI), ...[-1, 1].map((l) => cil(0.055, 0.055, 0.045, C.rosa, 0, -0.022, 0).rotateZ(Math.PI / 2).translateY(l * -0.19).translateX(0.93))];
export const sudadera = (ropa: string) => [cuerpo([[0, 0.34], [0.14, 0.34], [0.155, 0.36], [0.15, 0.42], [0.142, 0.52], [0.16, 0.63], [0.155, 0.7], [0.11, 0.745], [0.06, 0.76], [0, 0.76]], ropa), cuerpo([[0.148, 0.335], [0.16, 0.345], [0.16, 0.375], [0.15, 0.385]], oscuro(ropa, 0.7)),
  aro(0.085, 0.03, de('tela', ropa), 0, 0.745, -0.015).rotateX(Math.PI / 2 - 0.25), caja(0.15, 0.09, 0.02, oscuro(ropa, 0.8), 0, 0.42, 0.112, 0.01), ...[-0.03, 0.03].map((x) => cil(0.006, 0.006, 0.1, C.blanco, x, 0.61, 0.128, 6))];
export const mochila = () => [caja(0.25, 0.3, 0.13, de('tela', C.sol), 0, 0.4, -0.18, 0.05), caja(0.18, 0.13, 0.05, oscuro(C.sol, 0.8), 0, 0.42, -0.255, 0.02), ...[-1, 1].map((l) => tubo([[l * 0.09, 0.66, -0.12], [l * 0.1, 0.74, 0], [l * 0.1, 0.6, 0.125], [l * 0.12, 0.46, 0.06]], 0.014, oscuro(C.sol, 0.75)))];
export const pantalones = () => [-0.07, 0.07].flatMap((x) => [cil(0.07, 0.056, 0.34, de('tela', C.noche), x, 0.04, 0), caja(0.1, 0.075, 0.18, C.blanco, x, 0, 0.03, 0.03), caja(0.105, 0.025, 0.19, C.tinta, x, 0, 0.03, 0.01)]);
export const kimono = (ropa: string) => [cuerpo([[0, 0.03], [0.19, 0.03], [0.2, 0.05], [0.185, 0.2], [0.16, 0.38], [0.145, 0.5], [0.165, 0.62], [0.155, 0.7], [0.1, 0.75], [0.05, 0.765], [0, 0.765]], ropa), cuerpo([[0.15, 0.42], [0.168, 0.43], [0.166, 0.54], [0.15, 0.55]], C.sol), caja(0.16, 0.13, 0.05, C.sol, 0, 0.43, -0.135, 0.02),
  tubo([[-0.075, 0.76, 0.02], [-0.03, 0.68, 0.118], [0.05, 0.56, 0.13]], 0.016, C.blanco), tubo([[0.075, 0.76, 0.02], [0.03, 0.68, 0.112], [-0.02, 0.61, 0.125]], 0.016, C.blanco), tubo([[0.04, 0.42, 0.125], [0.07, 0.22, 0.142], [0.06, 0.05, 0.158]], 0.008, oscuro(ropa, 0.65)), ...[-0.07, 0.07].map((x) => caja(0.08, 0.035, 0.17, C.madera, x, 0, 0.04, 0.01))];
export const manga = (ropa: string, lado: number, mano: [number, number, number]) => { const c = caja(0.035, 0.2, 0.14, de('tela', ropa), lado * mano[0], mano[1] - 0.17, mano[2] - 0.05, 0.015); return grupo(0, 0, 0, 0, 1, brazo(ropa, lado, mano, 0.058), c); };

/** Personas: con kimono y sombrero de paja, o con sudadera y mochila. */
export function persona(ropa: string, moderna: boolean, pelo: string = C.tinta) {
  const ojos = grupo(0, 0.93, 0, 0, 1, ...ojo(-0.066), ...ojo(0.066)), boca = bola(0.02, '#9c2f45', 0, 0.85, 0.158); boca.scale.set(1.2, 0.3, 0.4);
  const g = grupo(0, 0, 0, 0, 1.05, ...rostro(pelo, !moderna), ojos, boca);
  if (moderna) g.add(...sudadera(ropa), ...mochila(), ...pantalones(), ...cascos(), brazo(ropa, 1), brazo(ropa, -1));
  else g.add(...kimono(ropa), manga(ropa, 1, [0.09, 0.47, 0.19]), manga(ropa, -1, [0.09, 0.47, 0.19]),
    torno([[0.4, 0.985], [0.41, 0.99], [0.3, 1.06], [0.18, 1.13], [0.06, 1.2], [0, 1.215]], '#f0c26a'), ...[0.4, 0.29, 0.18].map((r, i) => aro(r, 0.008, oscuro('#f0c26a', 0.7), 0, 0.992 + i * 0.078, 0).rotateX(Math.PI / 2)));
  return g;
}

export const puente = () => {
  const arco = (z: number, y: number, r: number, c: string) => tubo([[-1.7, y, z], [-0.9, y + 0.62, z], [0, y + 0.86, z], [0.9, y + 0.62, z], [1.7, y, z]], r, c);
  return grupo(0, 0, 0, 0, 1, ...[-0.36, 0.36].map((z) => arco(z, -0.03, 0.1, oscuro(C.madera, 0.7))), ...Array.from({ length: 23 }, (_, i) => { const x = (i / 22 - 0.5) * 3.3, h = (v: number) => 0.86 * (1 - Math.abs(v / 1.7) ** 1.95), t = caja(0.135, 0.05, 0.86, C.madera, x, 0.07 + h(x), 0, 0.01); t.rotation.z = Math.atan2(h(x + 0.05) - h(x - 0.05), 0.1); return t; }), ...[-0.46, 0.46].flatMap((z) => [arco(z, 0.55, 0.06, C.shu), arco(z, 0.05, 0.1, C.shu),
    ...([[-1.6, 0.05], [-0.8, 0.66], [0, 0.86], [0.8, 0.66], [1.6, 0.05]] as const).flatMap(([x, y]) => [cil(0.06, 0.06, 0.66, C.shu, x, y, z), bola(0.08, C.sol, x, y + 0.7, z)])]));
};

export const vagon = (c: string, morro = 0) => {
  const g = grupo(0, 0, 0, 0, 1, caja(1.5, 0.62, 0.62, C.blanco, 0, 0.08, 0, 0.12), caja(1.52, 0.1, 0.64, c, 0, 0.17, 0, 0.02), caja(1.52, 0.03, 0.64, oscuro(c, 0.65), 0, 0.29, 0, 0.01), ...[-0.4, 0.4].flatMap((x) => [caja(0.38, 0.13, 0.56, C.tinta, x, -0.02, 0, 0.02), ...[-0.29, 0.29].flatMap((z) => [-0.11, 0.11].map((q) => cil(0.07, 0.07, 0.04, C.asfalto, x + q, 0.02, z, 16).rotateX(Math.PI / 2)))]), ...[-0.33, 0.33].map((x) => caja(0.4, 0.08, 0.34, C.acera, x, 0.74, 0, 0.02)), tubo([[-0.12, 0.76, 0], [0.08, 0.92, 0], [-0.08, 1.02, 0]], 0.012, C.tinta), caja(0.03, 0.02, 0.4, C.tinta, -0.08, 1.02, 0, 0.005), ...[-0.312, 0.312].flatMap((z) => [-0.345, 0.355].map((x) => caja(0.012, 0.42, 0.012, C.asfalto, x, 0.2, z, 0.003))), caja(1.2, 0.05, 0.5, C.acera, 0, 0.7, 0), caja(1.2, 0.1, 0.5, C.tinta));
  for (const z of [-0.312, 0.312]) for (let i = 0; i < 4; i++) g.add(caja(0.29, 0.24, 0.018, C.asfalto, -0.52 + i * 0.35, 0.38, z, 0.01), caja(0.25, 0.2, 0.024, vidrio('#fff3c4'), -0.52 + i * 0.35, 0.4, z, 0.01));
  if (morro) g.add(caja(0.02, 0.26, 0.48, vidrio('#4a4490'), morro * 0.75, 0.36, 0, 0.01), caja(0.015, 0.03, 0.34, luz(C.sol), morro * 0.752, 0.65, 0, 0.004), bola(0.045, luz(C.sol), morro * 0.76, 0.24, 0.2), bola(0.045, luz(C.sol), morro * 0.76, 0.24, -0.2));
  return g;
};

export function torre(h: number) {
  const g = new THREE.Group();
  const ancho = (v: number) => 0.85 * (1 - v) ** 2 + 0.07;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(tubo(Array.from({ length: 7 }, (_, i) => { const v = i / 6; return [sx * ancho(v), h * v, sz * ancho(v)] as [number, number, number]; }), 0.05, C.shu));
  for (let i = 1; i < 9; i++) { const v = i / 9, w = ancho(v) * 2 + 0.08; g.add(caja(w, 0.055, w, i % 2 ? C.shu : C.blanco, 0, h * v, 0, 0.02)); }
  g.add(caja(0.75, 0.24, 0.75, C.blanco, 0, h * 0.44, 0), caja(0.78, 0.09, 0.78, luz(C.sol), 0, h * 0.44 + 0.08, 0), cil(0.02, 0.05, h * 0.22, C.blanco, 0, h, 0));
  return g;
}

export const semaforo = () =>
  grupo(0, 0, 0, 0, 1, cil(0.05, 0.06, 1.9, C.acera), caja(0.85, 0.28, 0.16, C.tinta, 0.35, 1.72, 0, 0.1), ...[0.1, 0.35, 0.6].map((x) => { const v = aro(0.1, 0.018, C.tinta, x, 1.86, 0.1, Math.PI); v.scale.z = 3; return v; }), caja(0.14, 0.2, 0.1, C.acera, 0, 0.9, 0.05, 0.02), cil(0.1, 0.13, 0.08, C.asfalto), bola(0.09, luz(C.menta), 0.1, 1.86, 0.08), bola(0.09, C.madera, 0.35, 1.86, 0.08), bola(0.09, C.madera, 0.6, 1.86, 0.08));

export const taxi = (c: string = C.sol) =>
  grupo(0, 0, 0, 0, 1, caja(1.18, 0.24, 0.56, c, 0, 0.13, 0, 0.09), caja(1.1, 0.06, 0.5, C.tinta, 0, 0.09, 0, 0.02), caja(0.62, 0.23, 0.48, vidrio('#4a4490'), -0.05, 0.35, 0, 0.09), caja(0.5, 0.05, 0.44, c, -0.05, 0.55, 0, 0.025), ...[-0.23, 0.23].map((z) => caja(0.035, 0.22, 0.03, c, -0.05, 0.35, z, 0.01)), caja(0.16, 0.08, 0.1, luz('#fff3c4'), -0.05, 0.59, 0, 0.02),
    ...[-0.6, 0.6].map((x) => caja(0.05, 0.07, 0.52, C.acera, x, 0.13, 0, 0.02)), ...[-0.19, 0.19].flatMap((z) => [caja(0.03, 0.055, 0.11, luz('#fff3c4'), 0.585, 0.24, z, 0.01), caja(0.03, 0.05, 0.1, luz(C.shu), -0.585, 0.24, z, 0.01)]), ...[-0.285, 0.285].flatMap((z) => [caja(1, 0.02, 0.01, oscuro(c, 0.7), 0, 0.25, z, 0.004), caja(0.07, 0.018, 0.015, C.acera, -0.18, 0.31, z, 0.004)]),
    ...[[-0.35, 0.27], [0.35, 0.27], [-0.35, -0.27], [0.35, -0.27]].flatMap(([x, z]) => [cil(0.125, 0.125, 0.09, C.tinta, x, 0.08, z, 28).rotateX(Math.PI / 2), cil(0.065, 0.065, 0.1, C.acera, x, 0.075, z, 20).rotateX(Math.PI / 2)]));

export function gato() {
  const pata = tubo([[0.3, 0.75, 0.15], [0.46, 1, 0.22], [0.42, 1.32, 0.24]], 0.12, C.blanco);
  const barriga = bola(0.5, C.blanco, 0, 0.5, 0); barriga.scale.y = 1.05;
  const oreja = (x: number) => { const o = cil(0.02, 0.15, 0.24, C.blanco, x, 1.5, 0, 4); o.rotation.z = -x * 0.9; return o; };
  return { cuerpo: grupo(0, 0, 0, 0, 1, barriga, bola(0.42, C.blanco, 0, 1.2, 0), oreja(-0.24), oreja(0.24), aro(0.33, 0.05, C.shu, 0, 0.9, 0.02).rotateX(Math.PI / 2), bola(0.09, C.sol, 0, 0.83, 0.36),
    bola(0.035, C.tinta, -0.15, 1.25, 0.39), bola(0.035, C.tinta, 0.15, 1.25, 0.39), bola(0.03, C.rosa, 0, 1.17, 0.42), ...[-1, 1].flatMap((l) => [0, 1].map((k) => cil(0.006, 0.006, 0.26, C.tinta, 0, -0.13, 0, 6).rotateZ(Math.PI / 2 + l * (0.12 - k * 0.24)).translateX(1.12 - k * 0.05).translateY(l * -0.32).translateZ(0.3))), ...[-0.24, 0.24].map((x) => { const o = cil(0.01, 0.08, 0.15, C.petalo, x, 1.52, 0.055, 4); o.rotation.z = -x * 0.9; return o; }), caja(0.2, 0.02, 0.1, oscuro(C.sol, 0.6), -0.15, 0.6, 0.47, 0.005), caja(0.02, 0.24, 0.1, oscuro(C.sol, 0.6), -0.15, 0.39, 0.47, 0.005), caja(0.3, 0.42, 0.08, C.sol, -0.15, 0.3, 0.46, 0.08)), pata };
}

/** Lee el contorno de una letra: solo usa M, L, H, V, Q y Z, siempre con posiciones absolutas. */
function contorno(d: string) {
  const s = new THREE.ShapePath();
  let x = 0, y = 0;
  for (const [, orden, numeros] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
    const n = (numeros.match(/-?[\d.]+/g) ?? []).map(Number);
    if (orden === 'Z') { s.currentPath!.autoClose = true; continue; }
    const cuantos = orden === 'Q' ? 4 : orden === 'H' || orden === 'V' ? 1 : 2;
    for (let i = 0; i < n.length; i += cuantos) {
      if (orden === 'Q') { s.quadraticCurveTo(n[i], n[i + 1], (x = n[i + 2]), (y = n[i + 3])); continue; }
      if (orden === 'H') x = n[i]; else if (orden === 'V') y = n[i]; else { x = n[i]; y = n[i + 1]; }
      if (orden === 'M' && !i) s.moveTo(x, y); else s.lineTo(x, y);
    }
  }
  return s.toShapes();
}
/** Un carácter japonés en volumen, apoyado en su base. */
export function letra(caracter: string, alto: number, c: Color, canto: Color, trazado = GLIFOS[caracter]) {
  const geo = new THREE.ExtrudeGeometry(contorno(trazado), { depth: 176, bevelEnabled: true, bevelSize: 9, bevelThickness: 21, bevelSegments: 5, curveSegments: 10 });
  geo.computeBoundingBox();
  const b = geo.boundingBox!, e = alto / 1000;
  geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -95);
  geo.scale(e, e, e);
  const malla = new THREE.Mesh(geo, [aMat(c), aMat(canto)]);
  malla.castShadow = malla.receiveShadow = true;
  return malla;
}

/** Base de la isla: un lado de hierba y piedra, y el otro de acera y hormigón. */
export function suelo(r: number, clasico: string, moderno: string, canto: string) {
  const perfil: [number, number][] = [[0, 0], [r * 0.96, 0], [r * 0.985, -0.02], [r, -0.08], [r, -0.42]];
  const guia = new THREE.CatmullRomCurve3([[r * 0.995, -0.4], [r * 0.97, -0.58], [r * 0.9, -0.95], [r * 0.7, -1.45], [r * 0.34, -1.85], [0.001, -2.02]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const roca = new THREE.LatheGeometry(guia.getPoints(22).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y)), 120), p = roca.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b = Math.min(1, (-0.42 - y) * 3) * (Math.sin(a * 9 + y * 5) * 0.03 + Math.sin(a * 23 - y * 9) * 0.02 + Math.sin(y * 17 + Math.sin(a * 4) * 2) * 0.025);
    p.setXYZ(i, x * (1 + b), y, z * (1 + b));
  }
  roca.computeVertexNormals();
  const g = grupo(0, 0, 0, 0, 1, torno(perfil, clasico, Math.PI, Math.PI), torno(perfil, moderno, 0, Math.PI), poner(roca, de('roca', canto), 0, 0, 0));
  if (clasico === C.hierba) g.add(prado(r, moderno === C.hierba), ...piedras(r, moderno === C.hierba));
  if (moderno === C.acera) { const b = aro(r * 0.965, 0.03, '#a9a5d6', 0, 0.005, 0, clasico === C.acera ? Math.PI * 2 : Math.PI); b.rotation.set(Math.PI / 2, 0, clasico === C.acera ? 0 : -Math.PI / 2); g.add(b); }
  return g;
}
/** Marca dónde crece hierba. La planta hierba.ts al montar la isla, cuando ya se sabe qué hueco queda libre. */
export function prado(r: number, entera = true) { const o = new THREE.Object3D(); o.userData.vivo = true; o.userData.prado = { r, entera }; return o; }
/** Piedras medio enterradas, en grupos de dos o tres. */
const piedras = (r: number, entera: boolean) => Array.from({ length: entera ? 16 : 11 }, (_, i) => {
  const n = Math.floor(i / 2.4), a = Math.PI / 2 + 0.2 + azarDe(n + 300) * (Math.PI * (entera ? 2 : 1) - 0.4) + azarDe(i + 20) * 0.07, q = r * (0.84 + azarDe(n + 400) * 0.08 + azarDe(i + 60) * 0.03), b = bola(0.05 + azarDe(i) * 0.07, i % 3 ? C.acera : oscuro(C.acera, 0.78), Math.cos(a) * q, 0.015, Math.sin(a) * q);
  b.scale.set(1.1 + azarDe(i + 5) * 0.5, 0.7, 0.9); b.rotation.y = i * 1.7; return b;
});
/** Material de una familia entera: el color lo pone cada vértice, así una isla se dibuja con pocas llamadas. */
const familias = new Map<string, THREE.Material>();
function unido(m: THREE.Material, contacto: boolean): THREE.Material {
  const f = m.userData.familia as Familia | undefined;
  if (!f) return m;
  const toca = f.lisa ? false : contacto || f.contacto, clave = `${f.lisa}${f.tipo}${f.rugosidad}${toca}${f.hoja}`;
  if (!familias.has(clave)) {
    const n = f.lisa ? new THREE.MeshBasicMaterial({ toneMapped: false, vertexColors: true }) : acabar(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true }), '', f.rugosidad, toca, f.tipo);
    n.userData.familia = { ...f, contacto: toca, tono: undefined };
    n.userData.hoja = f.hoja;
    familias.set(clave, n);
  }
  return familias.get(clave)!;
}
/**
 * Une todas las piezas quietas de la misma familia en una sola malla con índice.
 * Se copia directamente en su sitio final: sin duplicar vértices ni crear mallas intermedias.
 */
export function fundir(raiz: THREE.Group, contacto = false): THREE.Group {
  raiz.updateMatrixWorld(true);
  const lotes = new Map<THREE.Material, THREE.Mesh[]>(), sueltos: THREE.Object3D[] = [];
  const recorrer = (o: THREE.Object3D) => {
    if (o.userData.vivo || o instanceof THREE.Sprite) { sueltos.push(o); return; }
    if (o instanceof THREE.Mesh && !Array.isArray(o.material) && !o.material.map) {
      const m = unido(o.material, contacto), lote = lotes.get(m);
      if (lote) lote.push(o); else lotes.set(m, [o]);
    } else if (o instanceof THREE.Mesh) sueltos.push(o);
    [...o.children].forEach(recorrer);
  };
  recorrer(raiz);
  const salida = new THREE.Group(), normales = new THREE.Matrix3();
  for (const s of sueltos) salida.attach(s);
  for (const [m, mallas] of lotes) {
    let vertices = 0, indices = 0;
    for (const { geometry: g } of mallas) { vertices += g.attributes.position.count; indices += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(vertices * 3), nor = new Float32Array(vertices * 3), color = m.vertexColors ? new Float32Array(vertices * 3) : undefined, indice = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    let v = 0, n = 0;
    for (const { geometry: g, matrixWorld, material } of mallas) {
      const p = g.attributes.position, q = g.attributes.normal, e = matrixWorld.elements, a = normales.getNormalMatrix(matrixWorld).elements, P = p.array, Q = q.array, propio = g.attributes.color?.array, tono = (material as THREE.Material).userData.familia?.tono as THREE.Color | undefined;
      for (let i = 0, o = v * 3; i < p.count * 3; i += 3, o += 3) {
        const x = P[i], y = P[i + 1], z = P[i + 2], nx = Q[i], ny = Q[i + 1], nz = Q[i + 2];
        pos[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const u = a[0] * nx + a[3] * ny + a[6] * nz, w = a[1] * nx + a[4] * ny + a[7] * nz, t = a[2] * nx + a[5] * ny + a[8] * nz, l = 1 / (Math.sqrt(u * u + w * w + t * t) || 1);
        nor[o] = u * l; nor[o + 1] = w * l; nor[o + 2] = t * l;
        if (!color) continue;
        if (tono) { color[o] = tono.r; color[o + 1] = tono.g; color[o + 2] = tono.b; } else if (propio) { color[o] = propio[i]; color[o + 1] = propio[i + 1]; color[o + 2] = propio[i + 2]; }
      }
      const c = g.index ? g.index.array : undefined, cuantos = c ? c.length : p.count;
      for (let i = 0; i < cuantos; i++) indice[n++] = (c ? c[i] : i) + v;
      v += p.count;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (color) geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
    geo.setIndex(new THREE.BufferAttribute(indice, 1));
    const malla = new THREE.Mesh(geo, m);
    malla.castShadow = malla.receiveShadow = !(m instanceof THREE.MeshBasicMaterial) && !m.userData.hoja;
    salida.add(malla);
  }
  return salida;
}
/** Marca una pieza que se mueve, para que no se funda con el resto. */
export const vivo = <T extends THREE.Object3D>(o: T): T => { o.userData.vivo = true; return o; };
