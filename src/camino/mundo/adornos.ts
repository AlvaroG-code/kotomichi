/** Lo que flota en el cielo, por delante y por detrás de las islas. Cada franja del cielo tiene lo suyo. */
import * as THREE from 'three';
import { ligero } from './equipo';
import { C, bola, cil, farol, fundir, grupo, luz, plastico, resplandor, tubo, vagon } from './piezas';

export interface Adorno {
  zona: string;
  /** Posición en la franja: x de -1 a 1 (bordes de la ventana), y de 0 a 1. La z da la profundidad. */
  x: number; y: number; z: number;
  /** Ancho aproximado en píxeles. */
  tam: number;
  /** Media altura, en proporción al ancho. Sirve para saber si se ve. */
  alto?: number;
  crear: () => { grupo: THREE.Object3D; animar?: (t: number, g: THREE.Object3D) => void };
}

/** Bolas de cada nube: x, y, z y radio. La nube mide más o menos 1 de ancho. */
const NUBES = [
  [[-0.37, -0.03, 0, 0.1], [-0.23, 0.06, -0.02, 0.13], [-0.03, 0.14, -0.03, 0.18], [0.18, 0.08, -0.01, 0.14], [0.35, -0.02, 0, 0.11], [-0.13, -0.02, 0.12, 0.13], [0.08, -0.01, 0.14, 0.13], [0.25, -0.05, 0.1, 0.09]],
  [[-0.4, -0.05, 0, 0.08], [-0.27, 0.02, 0, 0.12], [-0.1, 0.08, -0.02, 0.14], [0.12, 0.16, -0.03, 0.18], [0.3, 0.03, 0, 0.13], [0.42, -0.05, 0, 0.08], [-0.16, -0.03, 0.12, 0.11], [0.03, -0.01, 0.14, 0.13], [0.22, -0.04, 0.12, 0.11]],
  [[-0.38, -0.03, 0, 0.1], [-0.21, 0.11, -0.02, 0.16], [0, 0.07, -0.02, 0.14], [0.17, 0.12, -0.02, 0.14], [0.35, 0, 0, 0.12], [-0.25, -0.05, 0.12, 0.1], [-0.07, -0.01, 0.14, 0.13], [0.14, -0.03, 0.13, 0.12], [0.44, -0.07, 0, 0.06]],
];
const nubes = new Map<number, THREE.BufferGeometry>();
/** Funde las bolas en una sola superficie blanda, con la panza casi plana. */
export function formaDeNube(n: number) {
  if (nubes.has(n)) return nubes.get(n)!;
  const bolas = NUBES[n], K = 0.013;
  const lejos = (x: number, y: number, z: number) => {
    let suma = 0;
    // Con la raíz a mano tarda varias veces menos que con Math.hypot, y aquí se llama cien mil veces
    for (const [a, b, c, r] of bolas) { const u = x - a, v = y - b, w = z - c; suma += Math.exp(-(Math.sqrt(u * u + v * v + w * w) - r) / K); }
    const d = -K * Math.log(suma + 1e-30), suelo = -y - 0.115, h = Math.max(0.05 - Math.abs(d - suelo), 0);
    return Math.max(d, suelo) + (h * h) / 0.2;
  };
  const g = new THREE.SphereGeometry(1, ligero ? 40 : 64, ligero ? 24 : 36), p = g.attributes.position, normal = g.attributes.normal, tono = new Float32Array(p.count * 3);
  const v = new THREE.Vector3(), clara = new THREE.Color('#ffffff'), baja = new THREE.Color('#c9c2ff'), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const eje = v.x * 0.3, dx = v.x * 0.55, l = Math.hypot(dx, v.y, v.z), ux = dx / l, uy = v.y / l, uz = v.z / l;
    // Se acerca desde fuera hasta tocar la superficie
    let r = 0.6;
    for (let paso = 0; paso < 40; paso++) { const d = lejos(eje + ux * r, uy * r, uz * r); r -= d * 0.9; if (d < 0.0008 || r < 0.02) break; }
    const x = eje + ux * r, y = uy * r, z = uz * r, e = 0.004;
    p.setXYZ(i, x, y, z);
    v.set(lejos(x + e, y, z) - lejos(x - e, y, z), lejos(x, y + e, z) - lejos(x, y - e, z), lejos(x, y, z + e) - lejos(x, y, z - e)).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
    t.lerpColors(baja, clara, THREE.MathUtils.smoothstep(y, -0.13, 0.06)).toArray(tono, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(tono, 3));
  nubes.set(n, g);
  return g;
}
const algodon = new Map<string, THREE.Material>();
/** Nube esponjosa que flota y respira un poco. */
const nube = (color: string, forma: number, ritmo = 1): Adorno['crear'] => () => {
  if (!algodon.has(color)) algodon.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.95, vertexColors: true }));
  const g = new THREE.Mesh(formaDeNube(forma % 3), algodon.get(color)!);
  g.rotation.x = 0.12;
  return { grupo: g, animar: (t, o) => {
    o.position.x += Math.sin(t * 0.22 * ritmo + forma) * 0.45;
    o.position.y += Math.sin(t * 0.5 * ritmo + forma * 2) * 0.12;
    g.scale.set(1 + Math.sin(t * 0.8 + forma) * 0.015, 1 + Math.sin(t * 0.8 + forma + 1.5) * 0.03, 1);
  } };
};

/** Grulla de papel. */
const grulla = (color: string, sombra: string, fase: number): Adorno['crear'] => () => {
  const pieza = (v: number[], c: string) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, plastico(c, 0.7));
  };
  const cuerpo = [pieza([-0.12, 0, 0.09, 0.14, 0, 0, 0, 0.17, 0, -0.12, 0, -0.09, 0, 0.17, 0, 0.14, 0, 0], color), pieza([-0.12, 0, 0.09, 0.14, 0, 0, -0.12, 0, -0.09], sombra),
    pieza([0.05, 0.08, 0, 0.16, 0, 0, 0.42, 0.36, 0], color), pieza([0.42, 0.37, 0, 0.35, 0.25, 0, 0.55, 0.25, 0], C.shu), pieza([-0.15, 0, 0, -0.04, 0.07, 0, -0.48, 0.3, 0], sombra)];
  const ala = (s: number) => { const a = new THREE.Group(); a.add(pieza([-0.13, 0, 0, 0.12, 0, 0, -0.06, 0, 0.52 * s], s > 0 ? color : sombra)); a.position.y = 0.09; return a; };
  const izq = ala(1), der = ala(-1), g = new THREE.Group();
  g.add(...cuerpo, izq, der);
  return { grupo: g, animar: (t, o) => { const a = Math.sin(t * 3.2 + fase) * 0.45 - 0.35; izq.rotation.x = a; der.rotation.x = -a; o.rotation.set(0.45, -0.35, Math.sin(t * 0.8 + fase) * 0.1); o.position.y += Math.sin(t * 0.8 + fase) * 0.4; o.position.x += Math.sin(t * 0.25 + fase) * 1.6; } };
};

/** Mástil con carpas de tela (koinobori). */
const carpas: Adorno['crear'] = () => {
  const g = grupo(0, 0, 0, 0, 1, cil(0.018, 0.022, 1.7, C.tinta, -0.42, -0.95, 0), bola(0.055, luz(C.sol), -0.42, 0.8, 0));
  const pie = nube('#ffffff', 2)().grupo;
  pie.position.set(-0.42, -0.82, 0.02); pie.scale.setScalar(0.62);
  g.add(pie);
  const peces = ([[C.tinta, '#5a52a8', 0.52, 1], [C.shu, '#ff9a7d', 0.18, 0.84], [C.gunjo, C.cielo, -0.1, 0.68]] as const).map(([c, claro, y, e]) => {
    const tramos = Array.from({ length: 7 }, (_, i) => {
      const r = [0.115, 0.125, 0.12, 0.105, 0.085, 0.062, 0.05][i], r2 = [0.125, 0.12, 0.105, 0.085, 0.062, 0.05, 0.1][i];
      const s = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, 0.125, 18, 1, true), plastico(i === 0 ? C.blanco : i % 2 ? c : claro));
      s.rotation.z = -Math.PI / 2;
      const p = new THREE.Group(); p.add(s); p.position.x = i * 0.12;
      if (i === 6) p.scale.z = 0.3;
      if (i === 1) p.add(bola(0.036, C.blanco, 0, 0.05, 0.1), bola(0.02, C.tinta, 0.002, 0.052, 0.132));
      return p;
    });
    g.add(grupo(-0.36, y, 0, 0, e, ...tramos));
    return tramos;
  });
  return { grupo: g, animar: (t) => peces.forEach((tr, j) => tr.forEach((p, i) => { p.position.y = Math.sin(t * 3 - i * 0.75 + j) * 0.012 * i; p.rotation.z = Math.cos(t * 3 - i * 0.75 + j) * 0.05 * i - 0.04; })) };
};

const luna: Adorno['crear'] = () => ({ grupo: grupo(0, 0, 0, 0, 1, bola(0.5, luz('#ffe9a8')), bola(0.1, luz('#f7d480'), -0.16, 0.14, 0.42), bola(0.07, luz('#f7d480'), 0.13, -0.1, 0.45), bola(0.05, luz('#f7d480'), 0.05, 0.25, 0.42), resplandor(C.sol, 2.3)) });
const farolillo = (c: string, fase: number): Adorno['crear'] => () => ({ grupo: farol(1.5, c), animar: (t, o) => { o.position.y += Math.sin(t * 0.7 + fase) * 0.5; o.rotation.z = Math.sin(t * 0.9 + fase) * 0.12; } });

/** Tren que cruza el cielo, como en los cuentos de trenes y estrellas. */
const trenVolador: Adorno['crear'] = () => {
  const coches = [-1, 0, 1].map((i) => fundir(vagon(C.sol, i))), g = new THREE.Group();
  coches.forEach((v, i) => { v.position.x = (i - 1) * 1.62; });
  const estela = tubo([[-2.4, 0.2, 0], [-3.4, 0.25, 0], [-5.2, 0.1, 0]], 0.06, luz(C.rosa)), estela2 = tubo([[-2.4, 0.5, 0], [-3.2, 0.55, 0], [-4.4, 0.45, 0]], 0.05, luz(C.sol));
  const dentro = grupo(0, 0, 0, 0, 0.3, ...coches, estela, estela2);
  g.add(dentro);
  return { grupo: g, animar: (t, o) => { const u = ((t * 0.045) % 1) * 2 - 1; o.position.x += u * 26; o.position.y += Math.sin(u * 3) * 1.6; o.rotation.set(0.15, -0.25, Math.cos(u * 3) * 0.12); coches.forEach((v, i) => { v.position.y = Math.sin(t * 2.4 - i * 0.8) * 0.07; }); } };
};

const puntos = new THREE.SphereGeometry(1, 6, 5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), arriba = new THREE.Vector3(0, 1, 0);
/** Fuegos artificiales: chispas que salen del centro, frenan y caen. */
const fuegos = (colores: string[], fase: number): Adorno['crear'] => () => {
  const n = 84, malla = new THREE.InstancedMesh(puntos, new THREE.MeshBasicMaterial({ toneMapped: false }), n);
  const dir = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; malla.setColorAt(i, new THREE.Color(colores[i % colores.length])); return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(i % 3 ? 0.5 : 0.31); });
  malla.frustumCulled = false;
  const p = new THREE.Vector3(), e = new THREE.Vector3();
  return { grupo: grupo(0, 0, 0, 0, 1, malla), animar: (t) => {
    const u = ((t + fase) % 4.2) / 2.6, abre = u < 1 ? 1 - (1 - u) ** 4 : 1, vida = u < 1 ? 1 - u ** 3 : 0;
    dir.forEach((d, i) => {
      p.copy(d).multiplyScalar(abre); p.y -= u * u * 0.14;
      q.setFromUnitVectors(arriba, e.copy(d).normalize());
      const g = 0.011 * vida;
      m4.compose(p, q, e.set(g, g * (1 + (1 - Math.min(u, 1)) * 5), g));
      malla.setMatrixAt(i, m4);
    });
    malla.instanceMatrix.needsUpdate = true;
  } };
};

/** Pétalos de cerezo cayendo por toda la franja. Mide 1 de ancho y 1 de alto. */
const petalos = (n: number): Adorno['crear'] => () => {
  const f = new THREE.Shape(); f.moveTo(0, -1); f.bezierCurveTo(1.1, -0.4, 0.8, 0.8, 0.18, 1); f.lineTo(0, 0.72); f.lineTo(-0.18, 1); f.bezierCurveTo(-0.8, 0.8, -1.1, -0.4, 0, -1);
  const malla = new THREE.InstancedMesh(new THREE.ShapeGeometry(f, 5), new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), n);
  const azar = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < n; i++) malla.setColorAt(i, new THREE.Color(i % 3 ? '#ffd3e4' : C.blanco));
  malla.frustumCulled = false;
  const p = new THREE.Vector3(), e = new THREE.Vector3(), giro = new THREE.Euler();
  return { grupo: grupo(0, 0, 0, 0, 1, malla), animar: (t) => {
    for (let i = 0; i < n; i++) {
      const y = (azar(i, 1) + t * (0.018 + azar(i, 2) * 0.02)) % 1;
      p.set(azar(i, 3) - 0.5 + Math.sin(t * 0.7 + i) * 0.018, 0.33 - y * 0.66, (azar(i, 4) - 0.5) * 0.3);
      q.setFromEuler(giro.set(t * (0.6 + azar(i, 5)) + i, t * 0.5 + i * 2, i));
      const s = 0.0032 + azar(i, 6) * 0.0042;
      m4.compose(p, q, e.set(s, s, s)); malla.setMatrixAt(i, m4);
    }
    malla.instanceMatrix.needsUpdate = true;
  } };
};

/** Abanico y sombrilla de papel. */
const sombrilla = (c: string, fase: number): Adorno['crear'] => () => {
  const g = fundir(grupo(0, 0, 0, 0, 1, new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.2, 64, 1, true), plastico(c)), ...Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return tubo([[0, 0.11, 0], [Math.cos(a) * 0.25, 0.012, Math.sin(a) * 0.25], [Math.cos(a) * 0.5, -0.095, Math.sin(a) * 0.5]], 0.007, C.tinta); }),
    (() => { const a = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.132, 64, 1, true), plastico(C.blanco)); a.position.y = 0.04; const b = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.08, 64, 1, true), plastico(c)); b.position.y = 0.068; const s = new THREE.Group(); s.add(a, b); return s; })(), cil(0.014, 0.014, 0.75, C.madera, 0, -0.68, 0), cil(0.03, 0.04, 0.06, C.tinta, 0, 0.09, 0)));
  return { grupo: g, animar: (t, o) => { o.rotation.set(0.75, t * 0.35 + fase, Math.sin(t * 0.6 + fase) * 0.25 - 0.3); o.position.y += Math.sin(t * 0.6 + fase) * 0.5; } };
};

const portada: Adorno[] = [
  { zona: 'dia', x: 0.93, y: 0.13, z: -9, tam: 380, crear: nube('#ffffff', 0) }, { zona: 'dia', x: 0.1, y: 0.11, z: -14, tam: 280, crear: nube('#fff0c4', 1) },
  { zona: 'dia', x: 1, y: 0.41, z: 5, tam: 330, crear: nube('#ffffff', 2, 1.4) }, { zona: 'dia', x: 0.1, y: 0.075, z: -4, tam: 135, crear: grulla(C.blanco, '#d9d4ff', 0) }, { zona: 'dia', x: 0.24, y: 0.115, z: -8, tam: 95, crear: grulla(C.petalo, C.rosa, 2) }, { zona: 'dia', x: 0.83, y: 0.065, z: -6, tam: 105, crear: grulla(C.menta, '#0f9d90', 4) },
  { zona: 'dia', x: -1, y: 0.495, z: -3, tam: 250, crear: nube('#fff0c4', 0) }, { zona: 'dia', x: 0.95, y: 0.66, z: -8, tam: 400, crear: nube('#ffffff', 1) },
];
const camino: Adorno[] = [
  { zona: 'dia', x: -0.98, y: 0.8, z: 4, tam: 260, crear: nube('#ffffff', 2) }, { zona: 'dia', x: 0.76, y: 0.86, z: -4, tam: 250, crear: carpas },
  { zona: 'rosa', x: 0, y: 0.5, z: -3, tam: 1900, alto: 0.36, crear: petalos(120) }, { zona: 'rosa', x: -0.8, y: 0.2, z: -5, tam: 190, crear: sombrilla(C.shu, 0) }, { zona: 'rosa', x: 0.79, y: 0.68, z: -7, tam: 220, crear: sombrilla(C.gunjo, 2) },
  { zona: 'rosa', x: 0.1, y: 0.12, z: -13, tam: 340, crear: nube('#ffb3d0', 1) }, { zona: 'rosa', x: -0.95, y: 0.62, z: 5, tam: 280, crear: nube('#ffffff', 0) }, { zona: 'rosa', x: 0.4, y: 0.84, z: -12, tam: 420, crear: nube('#ffb3d0', 2) },
  { zona: 'azul', x: 0, y: 0.3, z: -9, tam: 230, crear: trenVolador }, { zona: 'azul', x: -0.9, y: 0.25, z: -8, tam: 340, crear: nube('#8a80ff', 0) }, { zona: 'azul', x: 0.96, y: 0.55, z: 4, tam: 300, crear: nube('#b9b2ff', 1) }, { zona: 'azul', x: -0.2, y: 0.5, z: -12, tam: 380, crear: nube('#7165f5', 2) },
  { zona: 'azul', x: -0.87, y: 0.62, z: -3, tam: 60, crear: farolillo(C.shu, 0) }, { zona: 'azul', x: -0.8, y: 0.7, z: -9, tam: 46, crear: farolillo(C.sol, 1) },
  { zona: 'noche', x: -0.77, y: 0.13, z: -14, tam: 210, crear: luna }, { zona: 'noche', x: 0.05, y: 0.22, z: -12, tam: 330, crear: fuegos([C.sol, '#fff3c4', C.shu], 0) }, { zona: 'noche', x: 0.72, y: 0.4, z: -10, tam: 360, crear: fuegos([C.rosa, C.petalo, C.blanco], 1.5) }, { zona: 'noche', x: -0.72, y: 0.46, z: -12, tam: 300, crear: fuegos([C.menta, C.cielo, C.blanco], 2.8) }, { zona: 'noche', x: 0.35, y: 0.63, z: -13, tam: 300, crear: fuegos([C.sol, C.rosa], 3.4) },
  ...([[-0.87, 0.34, 2, C.shu], [-0.15, 0.47, -6, C.sol], [0.87, 0.16, -4, C.sol], [0.8, 0.72, -8, C.shu], [-0.87, 0.78, -5, C.rosa], [0.88, 0.6, 3, C.shu]] as const).map(([x, y, z, c], i): Adorno => ({ zona: 'noche', x, y, z, tam: 52, crear: farolillo(c, i * 1.3) })),
  { zona: 'alba', x: -0.93, y: 0.2, z: 4, tam: 300, crear: nube('#ffffff', 1) }, { zona: 'alba', x: 0.95, y: 0.3, z: -8, tam: 340, crear: nube('#fff0c4', 0) }, { zona: 'alba', x: -0.75, y: 0.38, z: -5, tam: 95, crear: grulla(C.blanco, '#d9d4ff', 1) }, { zona: 'alba', x: -0.6, y: 0.5, z: -8, tam: 70, crear: grulla(C.petalo, C.rosa, 3) }, { zona: 'alba', x: 0.12, y: 0.5, z: -11, tam: 330, crear: nube('#ffffff', 2) },
];
const sueltas: Adorno[] = [
  { zona: 'kana', x: -0.97, y: 0.94, z: 3, tam: 230, crear: nube('#ffffff', 0) }, { zona: 'kana', x: -0.32, y: 0.31, z: -4, tam: 105, crear: grulla(C.blanco, '#d9d4ff', 0) }, { zona: 'kana', x: 0.97, y: 0.93, z: 4, tam: 280, crear: nube('#ffffff', 2) },
  { zona: 'kanji', x: 0, y: 0.5, z: -3, tam: 1700, alto: 0.36, crear: petalos(80) }, { zona: 'kanji', x: -0.96, y: 0.94, z: 3, tam: 230, crear: nube('#ffffff', 1) }, { zona: 'kanji', x: 0.98, y: 0.94, z: 4, tam: 260, crear: nube('#ffffff', 0) },
  { zona: 'vocabulario', x: -0.97, y: 0.94, z: 3, tam: 240, crear: nube('#ffffff', 2) }, { zona: 'vocabulario', x: -0.3, y: 0.34, z: -5, tam: 56, crear: farolillo(C.shu, 0) }, { zona: 'vocabulario', x: -0.9, y: 0.45, z: -9, tam: 46, crear: farolillo(C.sol, 1) }, { zona: 'vocabulario', x: 0.97, y: 0.94, z: 4, tam: 270, crear: nube('#ffffff', 1) },
  { zona: 'clasificacion', x: -0.96, y: 0.94, z: 3, tam: 230, crear: nube('#ffffff', 0) }, { zona: 'clasificacion', x: -0.28, y: 0.34, z: -12, tam: 260, crear: fuegos([C.sol, '#fff3c4', C.shu], 0) }, { zona: 'clasificacion', x: -0.62, y: 0.42, z: -12, tam: 200, crear: fuegos([C.rosa, C.blanco, C.sol], 1.4) },
  { zona: 'perfil', x: -0.96, y: 0.94, z: 3, tam: 230, crear: nube('#ffffff', 1) }, { zona: 'perfil', x: -0.32, y: 0.32, z: -6, tam: 115, crear: grulla(C.petalo, C.rosa, 2) }, { zona: 'perfil', x: -0.86, y: 0.44, z: -8, tam: 80, crear: grulla(C.blanco, '#d9d4ff', 1) }, { zona: 'perfil', x: 0.97, y: 0.93, z: 4, tam: 270, crear: nube('#ffffff', 0) },
  { zona: 'inicio', x: 0.15, y: 0.17, z: -8, tam: 260, crear: nube('#ffffff', 0) }, { zona: 'inicio', x: 0.94, y: 0.24, z: 3, tam: 270, crear: nube('#ffffff', 1) }, { zona: 'inicio', x: 0.96, y: 0.82, z: 4, tam: 300, crear: nube('#ffffff', 2) }, { zona: 'inicio', x: -0.08, y: 0.075, z: -5, tam: 130, crear: grulla(C.blanco, '#d9d4ff', 0) }, { zona: 'inicio', x: 0.5, y: 0.09, z: -8, tam: 95, crear: grulla(C.petalo, C.rosa, 2) },
  { zona: 'perdido', x: 0, y: 0.5, z: -3, tam: 1900, alto: 0.36, crear: petalos(70) }, { zona: 'perdido', x: 0.1, y: 0.16, z: -8, tam: 300, crear: nube('#ffffff', 1) }, { zona: 'perdido', x: 0.93, y: 0.24, z: -5, tam: 330, crear: nube('#ffd3e4', 0) }, { zona: 'perdido', x: 0.55, y: 0.11, z: -6, tam: 58, crear: farolillo(C.sol, 0) }, { zona: 'perdido', x: 0.93, y: 0.78, z: 3, tam: 58, crear: farolillo(C.shu, 2) }, { zona: 'perdido', x: -0.4, y: 0.17, z: -5, tam: 120, crear: grulla(C.blanco, '#d9d4ff', 1) },
];
/** Los adornos de las franjas que tiene la página. */
export const adornosDe = (zonas: string[], conPortada: boolean) => [...(conPortada ? portada : []), ...camino, ...sueltas].filter((a) => zonas.includes(a.zona));
