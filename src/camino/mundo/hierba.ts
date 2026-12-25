/**
 * La hierba de las islas: matas de briznas, plumeros, tréboles, matas de hoja ancha y flores.
 * Primero se mira desde el propio suelo qué está ocupado, y después se planta solo en lo que queda libre.
 * Cada especie es una sola llamada de dibujo y el viento la mueve en la tarjeta gráfica.
 */
import * as THREE from 'three';
import { ligero } from './equipo';

/** Segundos que lleva soplando el viento. Lo actualizan las escenas en cada cuadro. */
export const viento = { value: 0 };

const azar = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function ruido(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), s = (t: number) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j);
  return (azar(i, j) * (1 - u) + azar(i + 1, j) * u) * (1 - v) + (azar(i, j + 1) * (1 - u) + azar(i + 1, j + 1) * u) * v;
}

/** Junta triángulos con su color. `tinte` dice cuánto le afecta el color propio de cada planta. */
class Planta {
  pos: number[] = []; color: number[] = []; tinte: number[] = [];
  punto(p: THREE.Vector3, c: THREE.Color, t: number) { this.pos.push(p.x, p.y, p.z); this.color.push(c.r, c.g, c.b); this.tinte.push(t); }
  /** Hoja o brizna curva: nace en `base`, sale hacia `giro` y se dobla `cae` al llegar arriba. */
  hoja(base: [number, number], giro: number, alto: number, cae: number, ancho: number, abajo: string, arriba: string, tramos = 2, panza = 0, desde = 0, t = 1) {
    const dx = Math.sin(giro), dz = Math.cos(giro), a = new THREE.Color(abajo), b = new THREE.Color(arriba);
    const en = (u: number, l: number) => { const w = ancho * (panza ? Math.sin(Math.PI * (0.12 + u * 0.88)) ** 0.8 : 1 - u ** 1.6) * l; return new THREE.Vector3(base[0] + dx * cae * u * u + dz * w, desde + alto * (u - 0.22 * cae * u * u), base[1] + dz * cae * u * u - dx * w); };
    for (let i = 0; i < tramos; i++) {
      const u = i / tramos, v = (i + 1) / tramos, cu = a.clone().lerp(b, u), cv = a.clone().lerp(b, v), p = [en(u, -1), en(u, 1), en(v, -1), en(v, 1)];
      for (const [q, c] of [[p[0], cu], [p[1], cu], [p[3], cv]] as const) this.punto(q, c, t);
      if (i < tramos - 1) for (const [q, c] of [[p[0], cu], [p[3], cv], [p[2], cv]] as const) this.punto(q, c, t);
    }
  }
  /** Corola: pétalos en abanico alrededor de un punto, con su botón en el centro. */
  corola(x: number, y: number, z: number, r: number, petalos: number, c: string, boton: string, copa = 0.15, t = 1) {
    const color = new THREE.Color(c), hondo = color.clone().multiplyScalar(0.72), o = new THREE.Vector3(x, y, z);
    for (let i = 0; i < petalos; i++) {
      const a = (i / petalos) * Math.PI * 2, w = (Math.PI / petalos) * 0.82, en = (g: number, l: number, alza: number) => new THREE.Vector3(x + Math.sin(g) * l, y + alza, z + Math.cos(g) * l);
      const iz = en(a - w, r * 0.72, copa * r * 0.6), de = en(a + w, r * 0.72, copa * r * 0.6), pu = en(a, r, copa * r);
      for (const [q, k] of [[o, hondo], [iz, color], [pu, color], [o, hondo], [pu, color], [de, color]] as const) this.punto(q, k, t);
    }
    const b = new THREE.Color(boton);
    for (let i = 0; i < 6; i++) { const e = (n: number) => new THREE.Vector3(x + Math.sin((n / 6) * Math.PI * 2) * r * 0.26, y + 0.02, z + Math.cos((n / 6) * Math.PI * 2) * r * 0.26); this.punto(new THREE.Vector3(x, y + r * 0.22, z), b, 0); this.punto(e(i), b, 0); this.punto(e(i + 1), b, 0); }
  }
  geometria() {
    const g = new THREE.BufferGeometry(), n = this.pos.length / 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.color, 3));
    g.setAttribute('tinte', new THREE.Float32BufferAttribute(this.tinte, 1));
    // Mirando casi al cielo reciben la misma luz que el suelo y la mata se ve blanda
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => { const v = new THREE.Vector3(this.pos[i * 3] * 0.9, 1, this.pos[i * 3 + 2] * 0.9).normalize(); return [v.x, v.y, v.z]; }).flat(), 3));
    return g;
  }
}
const HONDO = '#1c7a52', TALLO = '#3fa873';
const plantar = (hacer: (p: Planta) => void) => { const p = new Planta(); hacer(p); return p.geometria(); };
/** Todas miden 1 de alto; el tamaño real se decide al plantar. */
const ESPECIES = {
  mata: () => plantar((p) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + azar(i, 1) * 0.22; p.hoja([Math.sin(a) * r, Math.cos(a) * r], a + azar(i, 2), 0.6 + azar(i, 3) * 0.45, 0.2 + azar(i, 4) * 0.5, 0.075, HONDO, '#ffffff'); } }),
  plumero: () => plantar((p) => {
    for (let i = 0; i < 7; i++) p.hoja([0, 0], i * 0.9, 0.5 + azar(i, 5) * 0.2, 0.35, 0.03, HONDO, '#8fd98a', 2, 0, 0, 0);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, cae = 0.16 + azar(i, 6) * 0.12, x = Math.sin(a) * cae, z = Math.cos(a) * cae; p.hoja([0, 0], a, 0.86, cae, 0.012, TALLO, '#c9c46a', 2, 0, 0, 0); for (let k = 0; k < 4; k++) p.hoja([x * 0.8, z * 0.8], a + (k - 1.5) * 0.5, 0.34, 0.16, 0.034, '#d9b36a', '#fff3d6', 2, 1, 0.68, 0.5); }
  }),
  trebol: () => plantar((p) => { for (let i = 0; i < 5; i++) { const a = i * 2.1, r = 0.15 + azar(i, 8) * 0.45, x = Math.sin(a) * r, z = Math.cos(a) * r, y = 0.6 + azar(i, 9) * 0.4; p.hoja([x, z], a, y, 0.02, 0.025, HONDO, TALLO, 1, 0, 0, 0); p.corola(x, y, z, 0.3, 3, '#5fc98d', '#a8ecc4', 0.25); } }),
  ancha: () => plantar((p) => { for (let i = 0; i < 9; i++) p.hoja([0, 0], i * 2.4, 0.95 - i * 0.055, 0.35 + i * 0.05, 0.13, '#0f5f4c', '#6fd19a', 4, 1); }),
  margarita: () => plantar((p) => { for (let i = 0; i < 4; i++) p.hoja([0, 0], i * 1.7, 0.4, 0.3, 0.05, HONDO, TALLO, 2, 1, 0, 0); for (const [x, z, y] of [[0, 0, 1], [0.24, 0.12, 0.74], [-0.17, 0.2, 0.62]]) { p.hoja([x * 0.4, z * 0.4], Math.atan2(x, z), y, Math.hypot(x, z) * 0.6, 0.022, HONDO, TALLO, 2, 0, 0, 0); p.corola(x, y * 0.98, z, 0.2, 9, '#ffffff', '#ffc71f', 0.12); } }),
  campanilla: () => plantar((p) => { for (let i = 0; i < 5; i++) p.hoja([0, 0], i * 1.3, 0.5, 0.25, 0.045, HONDO, TALLO, 2, 1, 0, 0); for (const [x, z, y] of [[0.05, 0, 1], [-0.16, 0.1, 0.78], [0.18, 0.14, 0.64], [0, 0.22, 0.5]]) { p.hoja([0, 0], Math.atan2(x, z), y, Math.hypot(x, z), 0.02, HONDO, TALLO, 2, 0, 0, 0); p.corola(x, y * 0.95, z, 0.17, 5, '#ffffff', '#fff3c4', 0.7); } }),
};
type Especie = keyof typeof ESPECIES;
const hechas = new Map<Especie, THREE.BufferGeometry>();

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
material.onBeforeCompile = (s) => {
  s.uniforms.soplo = viento;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tinte;\nuniform float soplo;')
    .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb = color.rgb * mix(vec3(1.0), instanceColor.rgb, tinte);\n#endif')
    // Rachas que cruzan la isla: la punta se dobla y el pie no se mueve
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec3 pie = instanceMatrix[3].xyz; float racha = sin(soplo * 1.3 - pie.x * 1.1 - pie.z * 0.7), tiembla = sin(soplo * 4.1 + pie.x * 9.0 + pie.z * 7.0);
        vec3 empuje = vec3(0.17 + 0.2 * racha + 0.05 * tiembla, 0.0, 0.07 * racha + 0.05 * tiembla);
        mat3 g = mat3(instanceMatrix); transformed += (transpose(g) * empuje / length(g[1])) * position.y * position.y; }
      #endif`);
  // Las dos caras de la brizna se iluminan igual
  s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
};

const LADO = 320;
/** Suma 1 al entrar en un sólido y resta 1 al salir: si no da cero, ese punto del suelo está tapado. También apunta lo que pasa justo por encima. */
const sonda = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  vertexShader: 'varying float vAlto; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vAlto = -p.z; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying float vAlto; void main() { gl_FragColor = vec4(gl_FrontFacing ? 1.0 : -1.0, vAlto < 0.24 ? 1.0 : 0.0, 0.0, 1.0); }' });

async function ocupado(render: THREE.WebGLRenderer, raiz: THREE.Object3D, marca: THREE.Object3D, r: number) {
  const escena = new THREE.Scene(), camara = new THREE.OrthographicCamera(-r, r, r, -r, 0, 14), ocultos: THREE.Object3D[] = [], padre = raiz.parent;
  camara.position.y = 0.022; camara.up.set(0, 0, 1); camara.rotation.set(Math.PI / 2, 0, 0);
  marca.add(camara);
  raiz.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (o.visible && (o instanceof THREE.Sprite || o instanceof THREE.InstancedMesh || o.userData.movil || o.userData.hoja || m?.userData?.hoja)) { o.visible = false; ocultos.push(o); } });
  escena.add(raiz); escena.overrideMaterial = sonda; escena.updateMatrixWorld(true);
  const foto = new THREE.WebGLRenderTarget(LADO, LADO, { type: THREE.HalfFloatType, depthBuffer: false }), antes = render.getRenderTarget(), sombras = render.shadowMap.enabled, color = render.getClearColor(new THREE.Color()), alfa = render.getClearAlpha();
  render.setClearColor(0, 0); render.shadowMap.enabled = false;
  render.setRenderTarget(foto); render.clear(); render.render(escena, camara);
  render.setRenderTarget(antes); render.setClearColor(color, alfa); render.shadowMap.enabled = sombras;
  marca.remove(camara); escena.remove(raiz); if (padre) padre.add(raiz);
  for (const o of ocultos) o.visible = true;
  // La foto se recoge cuando la tarjeta gráfica la tiene lista, sin parar la página
  const datos = new Uint16Array(LADO * LADO * 4);
  await render.readRenderTargetPixelsAsync(foto, 0, 0, LADO, LADO, datos);
  foto.dispose();
  const v = new THREE.Vector3(), aPantalla = new THREE.Matrix4().multiplyMatrices(camara.projectionMatrix, new THREE.Matrix4().compose(camara.position, camara.quaternion, new THREE.Vector3(1, 1, 1)).invert());
  const mira = (x: number, z: number) => { v.set(x, 1, z).applyMatrix4(aPantalla); const i = Math.round((v.x * 0.5 + 0.5) * (LADO - 1)), j = Math.round((v.y * 0.5 + 0.5) * (LADO - 1)); if (i < 0 || j < 0 || i >= LADO || j >= LADO) return false; const k = (j * LADO + i) * 4; return Math.abs(THREE.DataUtils.fromHalfFloat(datos[k])) > 0.5 || THREE.DataUtils.fromHalfFloat(datos[k + 1]) > 0.5; };
  /** Mira el punto y su alrededor. */
  return (x: number, z: number, d: number) => mira(x, z) || mira(x + d, z) || mira(x - d, z) || mira(x, z + d) || mira(x, z - d);
}

const VERDES = ['#8fe6b4', '#7fe0ae', '#a9ec9c', '#c6ef8c', '#69d49b', '#d8ee9a'].map((c) => new THREE.Color(c)), PETALOS = ['#ffffff', '#ff9dc4', '#ffffff', '#ffd95c'].map((c) => new THREE.Color(c)), CAMPANAS = ['#8f86ff', '#6f62f5', '#ff8fbe'].map((c) => new THREE.Color(c));

/** Planta la hierba en todas las marcas `prado()` que haya dentro de la pieza. */
export async function sembrar(render: THREE.WebGLRenderer, raiz: THREE.Object3D) {
  const marcas: THREE.Object3D[] = [];
  raiz.traverse((o) => { if (o.userData.prado) marcas.push(o); });
  for (const marca of marcas) {
    const { r, entera } = marca.userData.prado as { r: number; entera: boolean }, tapa = await ocupado(render, raiz, marca, r * 1.02), plantas = new Map<Especie, [THREE.Matrix4, THREE.Color][]>();
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    const pon = (tipo: Especie, x: number, y: number, z: number, alto: number, ancho: number, giro: number, c: THREE.Color, vuelca = 0) => {
      e.set(vuelca, giro, 0, 'YXZ');
      const lista = plantas.get(tipo) ?? []; if (!lista.length) plantas.set(tipo, lista);
      lista.push([new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), new THREE.Vector3(ancho, alto, ancho)), c]);
    };
    const HUECO = ligero ? 0.14 : 0.108, n = Math.ceil(r / HUECO);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const s = i * 57 + j * 131, x = (i + (azar(s, 1) - 0.5) * 0.95) * HUECO, z = (j + (azar(s, 2) - 0.5) * 0.95) * HUECO, d = Math.hypot(x, z);
      if (d > r * 0.972 || (!entera && x > -0.05) || tapa(x, z, 0.035)) continue;
      // Junto a troncos, piedras y paredes la hierba crece más, y en los claros se queda corta
      const arrimada = tapa(x, z, 0.13), salvaje = ruido(x * 0.95 + 11, z * 0.95 + 4), color = VERDES[Math.floor(ruido(x * 1.4 + 30, z * 1.4) * 3.2 + azar(s, 3) * 2.7)], suerte = azar(s, 4), jardin = ruido(x * 1.7 + 70, z * 1.7 + 9);
      const alto = (0.085 + salvaje * 0.1 + azar(s, 5) * 0.05) * (arrimada ? 1.35 : 1);
      if (salvaje > 0.64 && suerte < 0.1 && d < r * 0.93) pon('plumero', x, 0, z, 0.4 + azar(s, 6) * 0.16, 0.42, s, PETALOS[0]);
      else if (arrimada && suerte < 0.16) pon('ancha', x, 0, z, 0.17 + azar(s, 6) * 0.08, 0.2, s, VERDES[0]);
      else if (jardin > 0.6 && suerte < 0.2) pon('margarita', x, 0, z, 0.2 + azar(s, 6) * 0.07, 0.23, s, PETALOS[Math.floor(jardin * 9 + suerte * 5) % 4]);
      else if (jardin < 0.3 && suerte < 0.16) pon('campanilla', x, 0, z, 0.24 + azar(s, 6) * 0.08, 0.25, s, CAMPANAS[Math.floor(suerte * 18.7) % 3]);
      else if (salvaje < 0.42 && suerte < 0.24) pon('trebol', x, 0, z, 0.075, 0.13, s, VERDES[s & 1]);
      else pon('mata', x, -0.004, z, alto, 0.13 + azar(s, 7) * 0.05, s, color);
    }
    // El borde: matas que asoman y se descuelgan sobre la tierra
    const pasos = Math.round((entera ? 2 : 1) * Math.PI * r / 0.05);
    for (let i = 0; i < pasos; i++) {
      const a = Math.PI / 2 + ((i + azar(i, 11)) / pasos) * Math.PI * (entera ? 2 : 1), x = Math.cos(a), z = Math.sin(a), cae = azar(i, 12);
      pon('mata', x * r * 0.982, -0.015 - cae * 0.03, z * r * 0.982, 0.1 + azar(i, 13) * 0.12, 0.13, Math.atan2(x, z), VERDES[Math.floor(azar(i, 14) * 5)], 0.7 + cae * 1.5);
    }
    for (const [tipo, lista] of plantas) {
      if (!hechas.has(tipo)) hechas.set(tipo, ESPECIES[tipo]());
      const malla = new THREE.InstancedMesh(hechas.get(tipo)!, material, lista.length);
      lista.forEach(([m, c], i) => { malla.setMatrixAt(i, m); malla.setColorAt(i, c); });
      malla.receiveShadow = true;
      marca.add(malla);
    }
  }
}
