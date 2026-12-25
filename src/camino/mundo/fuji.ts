/** El monte Fuji. El relieve y la pintura los esculpe scripts/fuji.mjs simulando la erosión; aquí se levanta la malla y se le pone bosque y refugios. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { C, caja, cil, grupo, luz, resplandor, tejado, vivo } from './piezas';
import { formaDeNube } from './adornos';
import { ligero } from './equipo';

const azar = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const paso = THREE.MathUtils.smoothstep, MALLA = 257, LADOS = ligero ? 168 : 252, ANILLOS = ligero ? 76 : 112;

let datos: { color: THREE.Texture; normal: THREE.Texture; alturas: Uint16Array } | undefined, pedido: Promise<void> | undefined;
export const fujiListo = () => !!datos;
/** Descarga el relieve. Solo se pide al acercarse a la isla; hasta entonces se ve su fotografía. */
export const cargarFuji = () => (pedido ??= (async () => {
  // La imagen se abre fuera del hilo de la página y, en el móvil, a su medida: ocupa cuatro veces menos memoria
  const textura = async (n: string) => {
    const url = `/fuji/${n}.webp`;
    let t: THREE.Texture;
    try {
      const r = await fetch(url), medida = ligero ? { resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'high' as const } : {};
      t = new THREE.Texture(await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', ...medida }));
      t.needsUpdate = true;
    } catch { t = await new THREE.TextureLoader().loadAsync(url); }
    t.flipY = false; t.anisotropy = 8;
    return t;
  };
  const [color, normal, r] = await Promise.all([textura('color'), textura('normal'), fetch('/fuji/alturas.bin')]);
  if (!r.ok) throw new Error('No se ha podido cargar el relieve del Fuji');
  color.colorSpace = THREE.SRGBColorSpace;
  datos = { color, normal, alturas: new Uint16Array(await r.arrayBuffer()) };
})());

/** Altura de la ladera, de 0 a 1, con x y z entre -1 y 1. */
function altura(x: number, z: number) {
  const g = datos!.alturas, n = MALLA, px = Math.min(n - 1.001, Math.max(0, (x * 0.5 + 0.5) * (n - 1))), pz = Math.min(n - 1.001, Math.max(0, (z * 0.5 + 0.5) * (n - 1))), i = Math.floor(px), j = Math.floor(pz), u = px - i, v = pz - j, k = j * n + i;
  return (((g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + n] * (1 - u) + g[k + n + 1] * u) * v) / 65535 - 0.05) * 1.2;
}

/** Abeto pequeño: tres faldas de ramas con el borde dentado, más oscuras por dentro. */
function abeto() {
  const pos: number[] = [], color: number[] = [], claro = new THREE.Color('#3fb67e'), oscura = new THREE.Color('#0a4a3b'), puntas = 9;
  [[0.12, 0.34, 0.56], [0.36, 0.26, 0.8], [0.6, 0.17, 1.05]].forEach(([y, r, cima], f) => {
    for (let i = 0; i < puntas * 2; i++) {
      const en = (q: number) => { const a = (q / (puntas * 2)) * Math.PI * 2 + f * 0.5, l = r * (q % 2 ? 0.68 : 1); return [Math.sin(a) * l, y + (q % 2 ? 0.05 : 0), Math.cos(a) * l]; };
      const a = en(i), b = en(i + 1);
      pos.push(0, cima, 0, ...a, ...b);
      for (const c of [oscura, claro, claro]) color.push(c.r, c.g, c.b);
    }
  });
  const g = new THREE.BufferGeometry(), t = new THREE.CylinderGeometry(0.035, 0.05, 0.2, 5).toNonIndexed(), m = new THREE.Color(C.madera);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); g.computeVertexNormals();
  t.translate(0, 0.08, 0); t.deleteAttribute('uv'); t.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: t.attributes.position.count }, () => [m.r, m.g, m.b]).flat(), 3));
  return mergeGeometries([g, t]);
}

export function fuji(r: number, h: number) {
  const pos: number[] = [], uv: number[] = [], indice: number[] = [];
  for (let j = 0; j <= ANILLOS; j++) for (let i = 0; i < LADOS; i++) {
    const u = (j / ANILLOS) ** 1.12, a = (i / LADOS) * Math.PI * 2, x = Math.sin(a) * u, z = Math.cos(a) * u;
    // El borde se mete bajo la hierba: así el encuentro no es una circunferencia
    pos.push(x * r, altura(x, z) * h + 0.02 - 0.09 * paso(u, 0.9, 1), z * r); uv.push(x * 0.5 + 0.5, z * 0.5 + 0.5);
    if (j < ANILLOS) { const p = j * LADOS + i, q = j * LADOS + ((i + 1) % LADOS); indice.push(p, p + LADOS, q, q, p + LADOS, q + LADOS); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indice);
  geo.computeVertexNormals();
  const monte = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: datos!.color, normalMap: datos!.normal, normalMapType: THREE.ObjectSpaceNormalMap, roughness: 0.9 }));
  monte.castShadow = monte.receiveShadow = true;

  // El bosque del pie: más alto y tupido abajo, se aclara y encoge al subir
  const sitios: THREE.Matrix4[] = [], tonos: THREE.Color[] = [], q = new THREE.Quaternion(), arriba = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 4200 && sitios.length < 1050; i++) {
    const a = azar(i, 1) * Math.PI * 2, d = Math.sqrt(0.3 + azar(i, 2) * 0.62), x = Math.sin(a) * d, z = Math.cos(a) * d, y = altura(x, z), claro = azar(Math.floor(x * 7), Math.floor(z * 7));
    // Por detrás no se ve la ladera: bastan los que asoman por el perfil
    if (z < -0.15 && azar(i, 9) < 0.72) continue;
    if (y > 0.15 || azar(i, 3) < y * 3 || (claro < 0.16 && azar(i, 4) < 0.7) || (Math.abs(x) < 0.17 && z > 0.45)) continue;
    const e = (0.19 + azar(i, 5) * 0.17) * (1 - y * 2.2);
    sitios.push(new THREE.Matrix4().compose(new THREE.Vector3(x * r, y * h - 0.01, z * r), q.setFromAxisAngle(arriba, i), new THREE.Vector3(e, e * (1.15 + azar(i, 6) * 0.5), e)));
    tonos.push(new THREE.Color().setHSL(0, 0, 0.72 + azar(i, 7) * 0.28).lerp(new THREE.Color('#ffe08a'), azar(i, 8) < 0.12 ? 0.6 : 0));
  }
  const bosque = new THREE.InstancedMesh(abeto(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), sitios.length);
  sitios.forEach((m, i) => { bosque.setMatrixAt(i, m); bosque.setColorAt(i, tonos[i]); });
  bosque.castShadow = bosque.receiveShadow = true;

  // Refugios de montaña junto a la senda, con la luz encendida para quien sube de noche
  const refugios = [[0.1, 0.63], [-0.1, 0.5], [0.085, 0.37]].map(([x, z], i) => grupo(x * r, altura(x, z) * h - 0.03, z * r, i % 2 ? 0.3 : -0.3, 0.72, caja(0.27, 0.13, 0.13, C.crema, 0, 0, 0, 0.008), caja(0.32, 0.2, 0.18, C.acera, 0, -0.19, 0, 0.01), ...[-0.07, 0.02, 0.09].map((v) => caja(0.045, 0.05, 0.01, luz('#ffd27a'), v, 0.055, 0.066, 0.002)), tejado(0.34, 0.2, 0.08, C.shu, 0.13, 0.01, 0.02)));
  return grupo(0, 0, 0, 0, 1, vivo(monte), vivo(bosque), ...refugios);
}

/**
 * Lo que se mueve alrededor: el sol sale por detrás y se posa en la cima (el «Fuji de diamante»),
 * las nubes dan la vuelta a la ladera y el viento levanta la nieve.
 */
export function cieloDelFuji(r: number, h: number) {
  const algodon = new THREE.MeshStandardMaterial({ color: C.blanco, roughness: 1, emissive: '#cfcaff', emissiveIntensity: 0.18 });
  const nube = (forma: number, ancho: number) => { const m = new THREE.Mesh(formaDeNube(forma), algodon); m.scale.set(ancho, ancho * 0.72, ancho * 0.8); m.castShadow = true; return vivo(m); };
  const nubes = [0, 1, 2, 1].map((f, i) => nube(f, [1.5, 1.15, 1.3, 0.9][i]));
  const rayos = vivo(grupo(0, 0, -0.06, 0, 1, ...Array.from({ length: 16 }, (_, i) => { const g = grupo(0, 0, 0, 0, 1, caja(i % 2 ? 0.05 : 0.08, i % 2 ? 0.34 : 0.55, 0.02, luz('#fff3c4'), 0, 1.5, 0, 0.005)); g.rotation.z = (i / 16) * Math.PI * 2; return g; })));
  const disco = (radio: number, c: string, z: number) => { const d = cil(radio, radio, 0.05, luz(c), 0, 0, 0, 64); d.rotation.x = Math.PI / 2; d.position.set(0, 0, z); return d; };
  const halo = resplandor(C.sol, 5.4, 0, 0, -2.2), sol = vivo(grupo(0, 0, -r * 0.62, 0, 1, disco(1.38, '#fff3c4', 0), disco(1.28, C.shu, 0.05), rayos, halo));
  // Nieve al viento: motas difusas, no bolitas
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 64;
  const p = lienzo.getContext('2d')!, d = p.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,.9)'); d.addColorStop(0.4, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = d; p.fillRect(0, 0, 64, 64);
  const polvo = vivo(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo), transparent: true, depthWrite: false, opacity: 0.7 }), 46));
  polvo.userData.hoja = true;
  polvo.frustumCulled = false;
  const m = new THREE.Matrix4();
  return {
    piezas: [...nubes, sol, polvo] as THREE.Object3D[],
    animar(t: number) {
      nubes.forEach((n, i) => {
        const a = t * (0.1 + i * 0.012) + (i * Math.PI) / 2 + 0.5, d = r * [0.86, 0.72, 0.94, 0.66][i];
        n.position.set(Math.sin(a) * d, h * [0.4, 0.56, 0.3, 0.66][i] + Math.sin(t * 0.7 + i * 2) * 0.05, Math.cos(a) * d * 0.9);
      });
      // Sube en 5 s, se queda en la cima y vuelve a bajar
      const v = (t + 4) % 18, alto = v < 5 ? paso(v, 0, 5) : v < 13 ? 1 : 1 - paso(v, 13, 18), arriba = paso(alto, 0.8, 1);
      sol.position.y = h * (0.35 + 0.66 * alto);
      rayos.rotation.z = t * 0.12;
      rayos.scale.setScalar(0.72 + arriba * (0.3 + Math.sin(t * 3) * 0.03));
      halo.scale.setScalar(4.2 + arriba * 1.8 + Math.sin(t * 2) * 0.12);
      for (let i = 0; i < polvo.count; i++) {
        const f = (t * (0.13 + azar(i, 4) * 0.1) + azar(i, 5)) % 1, s = Math.sin(f * Math.PI) * (0.5 + azar(i, 6)) * (0.6 + f);
        m.makeScale(s, s, s).setPosition(0.1 + f * (1.3 + azar(i, 7)), h * 0.99 + Math.sin(f * 5 + i) * 0.05 - f * f * 0.32, (azar(i, 8) - 0.5) * 0.5);
        polvo.setMatrixAt(i, m);
      }
      polvo.instanceMatrix.needsUpdate = true;
    },
  };
}
