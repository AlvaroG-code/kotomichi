/** Las escenas de las pestañas: cada carácter con sus objetos y su propio movimiento. */
import * as THREE from 'three';
import { peana } from './figuras';
import type { Gesto } from './habitacion';
import { C, aro, bola, caja, cil, de, fundir, grupo, letra, oscuro, torno, tubo, vivo } from './piezas';

type Escena = [piezas: THREE.Object3D[], animar: (t: number) => void, gesto?: (g: Gesto) => void];
const suave = THREE.MathUtils.smoothstep;
/** Salto con aplastamiento: se encoge, sube y rebota al caer. `f` va de 0 a 1. */
function saltar(o: THREE.Object3D, suelo: number, f: number, alto: number) {
  const aire = f > 0.15 && f < 0.6 ? Math.sin(((f - 0.15) / 0.45) * Math.PI) : 0, golpe = f < 0.15 ? Math.sin((f / 0.15) * Math.PI) : f > 0.6 && f < 0.85 ? Math.sin(((f - 0.6) / 0.25) * Math.PI) * 0.8 : 0;
  o.position.y = suelo + aire * alto;
  o.scale.set(1 + golpe * 0.07, 1 - golpe * 0.12 + aire * 0.04, 1 + golpe * 0.07);
}
const plana = (c: string, alto: number, color: string, x: number, y: number, z: number) => { const l = letra(c, alto, color, color); l.scale.z = 0.04; l.rotation.x = -Math.PI / 2; l.position.set(x, y, z); return l; };

const pincel = (c: string) => grupo(0, 0, 0, 0, 1, torno([[0.004, 0], [0.05, 0.1], [0.12, 0.3], [0.13, 0.44], [0.1, 0.54]], de('tela', C.tinta)), torno([[0.112, 0.36], [0.135, 0.44], [0.105, 0.55]], C.crema), cil(0.1, 0.105, 0.16, C.sol, 0, 0.52, 0), cil(0.085, 0.09, 1.9, c, 0, 0.66, 0), cil(0.06, 0.092, 0.12, C.sol, 0, 2.54, 0), tubo([[0, 2.66, 0], [0.1, 2.8, 0], [0, 2.92, 0], [-0.1, 2.8, 0], [0, 2.66, 0]], 0.018, C.shu));
const tintero = () => grupo(0, 0, 0, 0, 1, caja(1.25, 0.2, 0.85, C.tinta, 0, 0, 0, 0.05), caja(1.05, 0.03, 0.65, '#0b0724', 0, 0.185, 0, 0.01), cil(0.24, 0.24, 0.03, '#05030f', -0.3, 0.2, 0, 32), caja(0.62, 0.16, 0.2, oscuro(C.asfalto, 0.7), 0.24, 0.21, 0, 0.03), caja(0.3, 0.012, 0.13, C.sol, 0.24, 0.37, 0, 0.003));
const libro = (w: number, h: number, d: number, c: string) => grupo(0, 0, 0, 0, 1, caja(w, 0.04, d, c, 0, 0, 0, 0.01), caja(w * 0.95, h - 0.08, d * 0.94, C.crema, 0.015, 0.04, 0, 0.01), ...[0.3, 0.5, 0.7].map((v) => caja(w * 0.952, 0.006, d * 0.942, C.acera, 0.016, h * v, 0, 0.002)), caja(w, 0.04, d, c, 0, h - 0.04, 0, 0.01), caja(0.05, h, d, oscuro(c, 0.75), -w / 2, 0, 0, 0.02), caja(w * 0.45, 0.012, d * 0.3, C.blanco, 0.05, h, 0, 0.004));
const estrella = (r: number, c: string) => { const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + Math.PI / 2, q = i % 2 ? r * 0.46 : r; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } f.closePath(); const m = bola(0.1, c); m.geometry = new THREE.ExtrudeGeometry(f, { depth: r * 0.3, bevelEnabled: true, bevelSize: r * 0.1, bevelThickness: r * 0.12, bevelSegments: 4 }).translate(0, 0, -r * 0.15); return m; };

function kana(): Escena {
  // Dos caras de lo mismo: あ y ア, con し y ノ en la hoja. Se cambian al ponerse de canto, como las fichas de la tabla
  const caras = [letra('あ', 3.7, C.rosa, C.tinta), letra('ア', 3.7, C.menta, C.tinta)], a = vivo(grupo(0, 0, -0.9, 0, 1, ...caras)), p = vivo(fundir(pincel(C.shu)));
  const trazos = ['し', 'ノ'].map((c) => plana(c, 0.95, C.tinta, 0, 0.034, 0.45)), escrito = vivo(grupo(-1.35, 0, 2.05, 0.12, 1, ...trazos));
  const VUELTA = 0.75;
  let kata = false, desde = -9, ahora = 0;
  const ver = (k: boolean) => [caras, trazos].forEach(([h, t]) => { h.visible = !k; t.visible = k; });
  ver(false);
  p.rotation.set(0.32, 0, -0.42);
  const hoja = grupo(-1.35, 0, 2.05, 0.12, 1, caja(1.75, 0.02, 1.35, C.blanco, 0, 0.012, 0, 0.005), caja(1.9, 0.09, 0.12, C.tinta, 0, 0.02, -0.68, 0.03));
  return [[peana(C.gunjo, 3.7), a, p, hoja, escrito, grupo(1.35, 0, 2.1, -0.18, 1, tintero())], (t) => {
    ahora = t;
    const va = t - desde, giro = suave(va / VUELTA, 0, 1), vaiven = Math.sin(t * 0.8) * 0.14;
    saltar(a, 0, Math.max(0, (va % 3.4) - 1.4) / 1.3, 0.65);
    if (va < VUELTA) a.position.y = Math.sin((va / VUELTA) * Math.PI) * 1.1;
    else if (va < VUELTA + 0.25) { const g = Math.sin(((va - VUELTA) / 0.25) * Math.PI); a.scale.set(1 + g * 0.06, 1 - g * 0.11, 1 + g * 0.06); }
    a.rotation.y = vaiven + (giro < 0.5 ? giro : giro - 1) * Math.PI;
    ver(giro < 0.5 ? !kata : kata);
    // El pincel recorre el trazo de la hoja, し o ノ, y vuelve a mojar
    const f = (t % 5) / 5, baja = suave(f, 0.05, 0.12) * (1 - suave(f, 0.62, 0.7)), r = suave(f, 0.12, 0.6);
    const [x, z] = kata ? [-1.08 - r ** 1.5 * 0.56, 1.74 + r ** 0.85 * 0.68]
      : [r < 0.7 ? -1.55 : -1.55 + ((r - 0.7) / 0.3) * 0.5, 1.7 + (r < 0.7 ? (r / 0.7) * 0.75 : 0.75 - Math.sin(((r - 0.7) / 0.3) * Math.PI * 0.5) * 0.22)];
    const tinta = suave(f, 0.7, 0.82) * (1 - suave(f, 0.92, 1));
    p.position.set(x + (1.05 - x) * tinta, 0.06 + (1 - baja) * 0.55 - tinta * 0.28, z + (2.1 - z) * tinta);
  }, (g) => {
    if ((g !== 'hira' && g !== 'kata') || kata === (g === 'kata')) return;
    kata = !kata;
    // Recién hecha, sale ya cambiada. A media vuelta, deshace el giro desde donde iba
    if (ahora) desde = ahora - Math.max(0, VUELTA - (ahora - desde)); else ver(kata);
  }];
}
function kanji(): Escena {
  const g = vivo(letra('字', 3.7, C.gunjo, C.tinta));
  g.position.set(0, 0, -0.8);
  const hojas = ['わ', 'た', 'し'].map((c, i) => vivo(fundir(grupo(0, 0, 0, 0, 1, caja(0.95, 0.02, 1.2, C.blanco, 0, 0, 0, 0.004), plana(c, 0.62, [C.shu, C.gunjo, C.tinta][i], 0, 0.022, 0.3)))));
  const bote = grupo(2, 0, 1.7, 0, 1, torno([[0, 0], [0.36, 0], [0.42, 0.1], [0.42, 0.85], [0.36, 0.9], [0.34, 0.2], [0, 0.18]], C.menta), aro(0.42, 0.03, C.sol, 0, 0.66, 0).rotateX(Math.PI / 2), ...[[-0.12, 0.2, C.shu], [0.14, -0.14, C.rosa]].map(([x, r, c]) => { const q = pincel(c as string); q.scale.setScalar(0.72); q.rotation.set(Math.PI, 0, r as number); q.position.set(x as number, 2.25, 0); return q; }));
  return [[peana(C.sol, 3.7), g, ...hojas, bote, grupo(-1.75, 0, 1.8, 0.35, 1, libro(1.7, 0.34, 1.25, C.shu)), grupo(-1.7, 0.34, 1.8, 0.1, 1, libro(1.45, 0.26, 1.05, C.gunjo))], (t) => {
    // Da una vuelta entera, se detiene de frente y vuelve a girar
    g.rotation.y = suave((t % 6) / 6, 0.5, 0.85) * Math.PI * 2 + Math.sin(t * 0.9) * 0.08;
    hojas.forEach((h, i) => { const a = t * 0.45 + (i * Math.PI * 2) / 3; h.position.set(Math.sin(a) * 2.9, 2.5 + Math.sin(t * 1.1 + i * 2) * 0.45, Math.cos(a) * 1.9 - 0.4); h.rotation.set(0.9 + Math.sin(t * 1.4 + i) * 0.3, Math.sin(a) * 0.5, Math.cos(t * 1.2 + i) * 0.35); });
  }];
}
function vocabulario(): Escena {
  const g = vivo(letra('語', 3.6, C.menta, C.tinta));
  g.position.set(0, 0, -0.9);
  const fichas = (['わ', 'た', 'し', 'あ'] as const).map((c, i) => { const l = letra(c, 0.62, C.blanco, C.blanco); l.scale.z = 0.12; l.position.set(0, 0.2, 0.09); return vivo(grupo(0, 0, 0, 0, 1, fundir(grupo(0, 0, 0, 0, 1, caja(0.95, 1.05, 0.16, [C.shu, C.gunjo, C.rosa, C.sol][i], 0, 0, 0, 0.07))), l)); });
  const tapa = vivo(fundir(grupo(0, 0, 0, 0, 1, caja(1.7, 0.05, 1.3, C.gunjo, 0.85, 0, 0, 0.02), caja(0.7, 0.012, 0.35, C.sol, 0.85, 0.05, 0, 0.004)))); tapa.position.set(-0.85, 0.36, 0);
  const abierto = vivo(grupo(1.5, 0, 1.95, -0.2, 1, fundir(grupo(0, 0, 0, 0, 1, caja(1.7, 0.05, 1.3, C.gunjo, 0, 0, 0, 0.02), caja(1.6, 0.3, 1.22, C.crema, 0, 0.05, 0, 0.01), ...[0, 1, 2, 3].map((i) => caja(1.1 - (i % 2) * 0.3, 0.006, 0.05, C.asfalto, -0.1 - (i % 2) * 0.15, 0.35, -0.36 + i * 0.22, 0.002)))), tapa));
  return [[peana(C.rosa, 3.7), g, ...fichas, abierto, grupo(-1.75, 0, 1.9, 0.3, 1, libro(1.6, 0.3, 1.2, C.sol)), grupo(-1.7, 0.3, 1.9, -0.05, 1, libro(1.5, 0.36, 1.1, C.shu)), grupo(-1.75, 0.66, 1.9, 0.4, 1, libro(1.3, 0.24, 0.95, C.menta))], (t) => {
    g.rotation.z = Math.sin(t * 1.5) * 0.045; g.rotation.y = Math.sin(t * 0.7) * 0.2;
    tapa.rotation.z = 0.5 + (Math.sin(t * 1.1) * 0.5 + 0.5) * 1.9;
    // Las palabras salen del libro abierto y se colocan sobre la letra
    fichas.forEach((h, i) => { const f = (t * 0.14 + i / 4) % 1, e = suave(f, 0, 0.18) * (1 - suave(f, 0.86, 1)), s = suave(f, 0, 0.45); h.scale.setScalar(Math.max(0.001, e)); h.position.set(1.5 + (-3.6 + i * 0.35) * s * f * 1.3, 0.5 + Math.sin(Math.min(1, f * 1.15) * Math.PI * 0.62) * 4, 1.7 - s * 1.2); h.rotation.set(0, Math.sin(t + i) * 0.35, (0.5 - f) * 0.5); });
  }];
}
function clasificacion(): Escena {
  const g = vivo(letra('位', 2.5, C.sol, C.tinta));
  const escalon = (x: number, h: number, c: string, n: number) => grupo(x, 0, 0, 0, 1, caja(1.9, h, 1.9, c, 0, 0, 0, 0.06), caja(2, 0.12, 2, C.blanco, 0, h, 0, 0.04), ...Array.from({ length: n }, (_, i) => { const e = estrella(0.17, C.sol); e.position.set((i - (n - 1) / 2) * 0.46, h * 0.52, 0.98); return e; }));
  const copa = vivo(fundir(grupo(0, 0, 0, 0, 1, caja(0.7, 0.24, 0.7, C.tinta, 0, 0, 0, 0.04), torno([[0, 0.24], [0.27, 0.24], [0.25, 0.32], [0.09, 0.42], [0.08, 0.62], [0.16, 0.7], [0.4, 0.92], [0.5, 1.2], [0.54, 1.58], [0.49, 1.6], [0.44, 1.22], [0, 0.8]], C.sol), ...[-1, 1].map((l) => tubo([[l * 0.5, 1.42, 0], [l * 0.82, 1.4, 0], [l * 0.78, 1.08, 0], [l * 0.42, 0.96, 0]], 0.05, C.sol)), (() => { const e = estrella(0.2, C.blanco); e.position.set(0, 1.2, 0.5); return e; })())));
  copa.position.set(-1.95, 1.27, -0.1);
  const medalla = vivo(fundir(grupo(0, 0, 0, 0, 1, cil(0.46, 0.46, 0.12, C.acera, 0, -0.06, 0, 48).rotateX(Math.PI / 2), aro(0.46, 0.05, C.blanco), (() => { const e = estrella(0.24, C.gunjo); e.position.z = 0.1; return e; })(), ...[-1, 1].map((l) => { const b = caja(0.2, 0.8, 0.03, l > 0 ? C.shu : C.blanco, 0, 0, 0, 0.005); b.position.set(l * 0.16, 0.76, -0.04); b.rotation.z = l * -0.24; return b; }))));
  const estrellas = Array.from({ length: 7 }, (_, i) => vivo(estrella(0.2 + (i % 3) * 0.05, [C.sol, C.rosa, C.blanco][i % 3])));
  return [[peana(C.gunjo, 3.7), grupo(-1.95, 0, -0.1, 0, 1, escalon(0, 1.15, C.menta, 2)), escalon(0, 1.75, C.shu, 1), grupo(1.95, 0, -0.1, 0, 1, escalon(0, 0.75, C.rosa, 3)), g, copa, medalla, ...estrellas], (t) => {
    saltar(g, 1.87, (t % 2.6) / 1.2, 0.55);
    copa.rotation.y = t * 0.9;
    medalla.position.set(1.95, 1.55 + Math.sin(t * 1.4) * 0.12, -0.1); medalla.rotation.y = Math.sin(t * 1.2) * 0.8;
    estrellas.forEach((e, i) => { const a = t * 0.5 + (i * Math.PI * 2) / 7; e.position.set(Math.sin(a) * 3.1, 3.4 + Math.sin(t * 1.3 + i * 1.7) * 0.7, Math.cos(a) * 1.5 - 0.4); e.rotation.set(0, t * 1.6 + i, 0.2); });
  }];
}
function perfil(): Escena {
  const g = vivo(letra('私', 3.5, C.shu, C.tinta));
  g.position.set(0, 0, -0.95);
  const sello = vivo(fundir(grupo(0, 0, 0, 0, 1, cil(0.36, 0.36, 0.14, C.shu), cil(0.3, 0.36, 0.3, C.madera, 0, 0.14, 0), torno([[0.2, 0.42], [0.13, 0.6], [0.13, 0.85], [0.27, 1.08], [0.27, 1.25], [0.12, 1.4], [0, 1.42]], C.madera), aro(0.3, 0.03, C.sol, 0, 0.42, 0).rotateX(Math.PI / 2))));
  const marca = vivo(fundir(grupo(0, 0, 0, 0, 1, aro(0.3, 0.035, C.shu, 0, 0, 0).rotateX(Math.PI / 2), plana('私', 0.36, C.shu, 0, -0.004, 0.17)))); marca.scale.y = 0.3; marca.position.set(-1.1, 0.13, 2.1);
  const pasaporte = grupo(-1.45, 0, 2.05, 0.12, 1, caja(2, 0.05, 1.4, C.gunjo, 0, 0, 0, 0.015), caja(0.94, 0.05, 1.3, C.crema, -0.49, 0.05, 0, 0.012), caja(0.94, 0.05, 1.3, C.crema, 0.49, 0.05, 0, 0.012), caja(0.34, 0.008, 0.42, C.rosa, -0.7, 0.1, -0.3, 0.002), ...[0, 1, 2].map((i) => caja(0.36, 0.006, 0.05, C.asfalto, -0.28, 0.1, -0.42 + i * 0.14, 0.002)), ...[0, 1].map((i) => caja(0.72, 0.006, 0.05, C.acera, -0.49, 0.1, 0.2 + i * 0.16, 0.002)));
  const maleta = vivo(fundir(grupo(0, 0, 0, 0, 1, caja(1.35, 1.5, 0.62, C.sol, 0, 0.12, 0, 0.16), ...[-0.42, -0.14, 0.14, 0.42].map((x) => caja(0.07, 1.34, 0.66, oscuro(C.sol, 0.82), x, 0.2, 0, 0.02)), caja(1.38, 0.05, 0.05, C.tinta, 0, 0.86, 0.31, 0.01), ...[-0.5, 0.5].flatMap((x) => [cil(0.09, 0.09, 0.1, C.tinta, x, 0, 0.14, 18).rotateX(Math.PI / 2), caja(0.14, 0.18, 0.05, C.acera, x * 0.9, 0.78, 0.32, 0.01)]), tubo([[-0.28, 1.6, 0], [-0.28, 2.15, 0], [-0.2, 2.24, 0], [0.2, 2.24, 0], [0.28, 2.15, 0], [0.28, 1.6, 0]], 0.045, C.tinta), cil(0.2, 0.2, 0.02, C.shu, 0, 0, 0, 32).rotateX(Math.PI / 2).translateY(0.34).translateZ(-1.2), caja(0.36, 0.24, 0.02, C.gunjo, -0.28, 0.42, 0.335, 0.005))));
  maleta.position.set(1.85, 0, 1.55);
  return [[peana(C.menta, 3.7), g, sello, marca, pasaporte, maleta], (t) => {
    g.rotation.y = Math.sin(t * 0.8) * 0.2; g.position.y = Math.abs(Math.sin(t * 1.6)) * 0.12;
    // Sube, coge impulso y sella de golpe
    const f = (t % 3.6) / 3.6, alto = f < 0.42 ? suave(f, 0.08, 0.34) : 1 - Math.min(1, ((f - 0.42) / 0.07) ** 2), y = f > 0.6 ? suave(f, 0.62, 0.8) * 0.9 : alto * 1.5;
    sello.position.set(-1.1 - suave(f, 0.62, 0.8) * 0.9 * (1 - suave(f, 0.93, 1)) - 0, 0.12 + (f > 0.93 ? 0.9 * (1 - suave(f, 0.93, 1)) : y), 2.1);
    marca.visible = f > 0.49 || f < 0.08; sello.rotation.z = Math.sin(f * Math.PI * 2) * 0.12 * (f < 0.42 ? 1 : 0);
    maleta.rotation.z = f > 0.49 && f < 0.75 ? Math.sin((f - 0.49) * 70) * 0.07 * (1 - (f - 0.49) / 0.26) : 0;
  }];
}
export const pestanas: Record<string, () => Escena> = { kana, kanji, vocabulario, clasificacion, perfil };
