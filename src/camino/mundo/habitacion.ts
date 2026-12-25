/**
 * La habitación de Inicio. Cada objeto cuenta algo del estudio: el pergamino, la palabra del día;
 * el bonsái, la racha; el daruma, la meta; las tarjetas, el repaso, y el libro, la lección.
 */
import * as THREE from 'three';
import { A_MANO, lona } from './equipo';
import { enCasa } from './figuras';
import { C, ambiente, aro, bola, caja, cerezo, cil, de, fundir, grupo, luz, maquina, oscuro, pino, plastico, resplandor, suelo, tejado, torii, torno, tubo, vidrio, vivo } from './piezas';

export type Gesto = 'palabra' | 'racha' | 'meta' | 'repaso' | 'leccion' | 'cumplida' | 'pendiente' | 'hira' | 'kata';
const suave = THREE.MathUtils.smoothstep, PISO = 0.42, PAJA = '#d3dc97', RIBETE = '#2f6b57', PARED = '#fbe6c4', VIGA = '#6b3a2e';

/** Superficie pintada en un lienzo: el pergamino y las tarjetas. */
function pintada(w: number, h: number, pintar: (p: CanvasRenderingContext2D) => void, px = 220) {
  const l = lona(Math.round(w * px), Math.round(h * px));
  const p = l.getContext('2d', A_MANO)!; p.scale(px, px); pintar(p);
  const mapa = new THREE.CanvasTexture(l); mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.85, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}
const escribir = (p: CanvasRenderingContext2D, c: string, tam: number, x: number, y: number, tinta: string, letra = '"Shippori Mincho"') => { p.fillStyle = tinta; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `600 ${tam}px ${letra}`; p.fillText(c, x, y); };

/** Sin que se pisen: dos esteras a la misma altura parpadean al moverse la isla. */
const esteras = () => [0, 1, 2, 3].flatMap((f) => (f % 2 ? [-1.8, 0, 1.8] : [-1.35, 1.35]).map((x) => {
  const w = f % 2 ? 1.78 : 2.68, z = -1.86 + f * 0.93;
  return grupo(x - 0.2, PISO, z, 0, 1, caja(w, 0.05, 0.91, de('tela', PAJA), 0, 0, 0, 0.01), ...[-0.424, 0.424].map((k) => caja(w + 0.012, 0.064, 0.078, de('tela', RIBETE), 0, 0, k, 0.005)));
}));

/** Pared con la ventana redonda y su celosía. */
function paredRedonda() {
  const f = new THREE.Shape([[-1.9, 0], [1.9, 0], [1.9, 2.75], [-1.9, 2.75]].map(([x, y]) => new THREE.Vector2(x, y))), hueco = new THREE.Path();
  hueco.absarc(0.35, 1.52, 0.82, 0, Math.PI * 2, true); f.holes.push(hueco);
  const muro = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }), plastico(PARED, 0.9));
  muro.castShadow = muro.receiveShadow = true;
  return grupo(-2.96, PISO, -0.35, Math.PI / 2, 1, muro, aro(0.84, 0.06, VIGA, 0.35, 1.52, 0.1), ...[-0.4, 0, 0.4].map((x) => caja(0.035, Math.sqrt(0.67 - x * x) * 2, 0.035, VIGA, 0.35 + x, 1.52 - Math.sqrt(0.67 - x * x), 0.06, 0.005)), ...[-0.28, 0.28].map((y) => caja(Math.sqrt(0.67 - y * y) * 2, 0.035, 0.035, VIGA, 0.35, 1.5 + y, 0.06, 0.005)));
}

function daruma() {
  const rojo = plastico(C.shu, 0.35), cuerpo = torno([[0, 0], [0.3, 0.02], [0.46, 0.18], [0.52, 0.42], [0.49, 0.68], [0.36, 0.92], [0.18, 1.02], [0, 1.04]], rojo), cara = bola(0.36, C.crema, 0, 0.62, 0.22); cara.scale.set(0.98, 0.78, 0.85);
  const ceja = (l: number) => tubo([[l * 0.03, 0.76, 0.51], [l * 0.13, 0.85, 0.5], [l * 0.27, 0.8, 0.42]], 0.028, C.tinta), bigote = (l: number) => tubo([[l * 0.03, 0.5, 0.53], [l * 0.13, 0.46, 0.51], [l * 0.24, 0.52, 0.44]], 0.02, C.tinta);
  const oro = [-1, 0, 1].map((i) => tubo([[i * 0.15 - 0.06, 0.13, 0.43 - Math.abs(i) * 0.05], [i * 0.15, 0.25, 0.5 - Math.abs(i) * 0.06], [i * 0.15 + 0.06, 0.13, 0.43 - Math.abs(i) * 0.05]], 0.016, C.sol));
  const pupila = (l: number) => { const b = bola(0.045, C.tinta, l * 0.13, 0.66, 0.555); b.scale.z = 0.5; return b; };
  const blanco = (l: number) => { const b = bola(0.095, C.blanco, l * 0.13, 0.66, 0.475); b.scale.z = 0.7; return b; };
  const falta = vivo(grupo(0, 0, 0, 0, 1, pupila(1)));
  return { grupo: vivo(grupo(0, 0, 0, 0, 1, fundir(grupo(0, 0, 0, 0, 1, cuerpo, cara, ceja(1), ceja(-1), bigote(1), bigote(-1), blanco(1), blanco(-1), pupila(-1), tubo([[-0.06, 0.4, 0.51], [0, 0.38, 0.52], [0.06, 0.4, 0.51]], 0.014, C.shu), ...oro)), falta)), falta };
}

/** Manta de la mesa baja: cae en pliegues y lleva un ribete claro. */
function colcha() {
  const filas = [[0.44, 1, 0], [0.43, 1.05, 0.004], [0.36, 1.1, 0.01], [0.2, 1.19, 0.03], [0.1, 1.26, 0.045], [0.1, 1.265, 0.045], [0.02, 1.32, 0.055], [0, 1.3, 0.055]], n = 128, trozo = (desdeFila: number, hasta: number, c: string) => {
    const pos: number[] = [], ind: number[] = [];
    for (let j = desdeFila; j <= hasta; j++) for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, [y, k, onda] = filas[j], q = 1 / (Math.abs(Math.cos(a)) ** 7 + Math.abs(Math.sin(a)) ** 7) ** (1 / 7), r = q * (k + Math.sin(a * 22) * onda);
      pos.push(Math.cos(a) * r * 0.86, y, Math.sin(a) * r * 0.6 + Math.sin(a) * (k - 1) * 0.3);
      if (j < hasta && i < n) { const p = (j - desdeFila) * (n + 1) + i; ind.push(p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(ind); g.computeVertexNormals();
    return new THREE.Mesh(g, de('tela', c));
  };
  return grupo(0, 0, 0, 0, 1, trozo(0, 4, C.shu), trozo(5, 7, '#ffd3a8'));
}

/** Gata dormida hecha un ovillo sobre su cojín. */
function dormida() {
  const manto = plastico('#fffaf2', 0.9), mancha = plastico('#f0a35c', 0.9), cuerpo = bola(0.42, manto, 0, 0.24, 0); cuerpo.scale.set(1.15, 0.62, 0.92);
  const lomo = bola(0.3, mancha, -0.12, 0.34, -0.06); lomo.scale.set(1, 0.62, 0.9);
  const oreja = (x: number, c: THREE.Material) => { const o = cil(0.01, 0.075, 0.13, c, x, 0.4, 0.2, 4); o.rotation.z = -(x - 0.3) * 1.4; return o; };
  const ojo = (x: number) => tubo([[x - 0.035, 0.31, 0.4], [x, 0.295, 0.415], [x + 0.035, 0.31, 0.4]], 0.008, C.tinta);
  return vivo(fundir(grupo(0, 0, 0, 0, 1, cuerpo, lomo, bola(0.2, manto, 0.3, 0.29, 0.22), oreja(0.2, mancha), oreja(0.4, manto), ojo(0.23), ojo(0.37), bola(0.018, C.rosa, 0.3, 0.27, 0.425), tubo([[-0.42, 0.18, 0.05], [-0.38, 0.14, 0.36], [-0.05, 0.1, 0.46], [0.16, 0.12, 0.44]], 0.07, mancha))));
}

export function habitacion(radio: number) {
  const eco: Partial<Record<Gesto, number>> = {}, desde = (t: number, g: Gesto) => t - (eco[g] ?? -99);
  let ahora = 0, cumplida = false;

  // Obra: tarima, columnas, paredes y el alero de tejas
  const poste = (x: number, z: number, h = 2.85) => caja(0.14, h, 0.14, VIGA, x, PISO - 0.02, z, 0.015);
  const obra = [
    caja(5.75, 0.34, 4.05, de('madera', VIGA), -0.2, 0.06, -0.42, 0.02), ...[-2.8, -1, 0.8, 2.4].map((x) => caja(0.3, 0.1, 0.3, C.acera, x, 0, 1.85, 0.04)),
    // La viga de debajo también evita que la hierba crezca a través de las tablas
    caja(5.7, 0.2, 0.52, VIGA, -0.2, 0.17, 1.84, 0.01),
    ...Array.from({ length: 4 }, (_, i) => caja(5.75, 0.06, 0.18, '#b5714a', -0.2, PISO - 0.05, 1.53 + i * 0.19, 0.012)), ...esteras(),
    poste(-3, -2.36), poste(2.62, -2.36), poste(-3, 1.5), poste(-1.12, -2.36), poste(0.92, -2.36), caja(5.8, 0.15, 0.17, VIGA, -0.2, PISO + 2.72, -2.36, 0.02), caja(0.17, 0.15, 4.05, VIGA, -3, PISO + 2.72, -0.42, 0.02),
    caja(1.8, 2.75, 0.1, plastico(PARED, 0.9), -2.06, PISO, -2.4, 0.01), caja(1.62, 2.75, 0.1, plastico(PARED, 0.9), 1.77, PISO, -2.4, 0.01), caja(2, 0.62, 0.1, plastico(PARED, 0.9), -0.1, PISO + 2.13, -2.4, 0.01), caja(2, 0.09, 0.2, VIGA, -0.1, PISO + 2.08, -2.36, 0.01),
    paredRedonda(), grupo(-0.2, 0, -2.45, 0, 1, caja(5.2, 0.13, 0.2, C.tinta, 0, PISO + 3.5, 0, 0.04), tejado(6.5, 1.5, 0.62, C.gunjo, PISO + 2.92, 0.8, 0.16, 24)), grupo(-3.05, 0, -0.35, Math.PI / 2, 1, caja(3.75, 0.12, 0.18, C.tinta, 0, PISO + 3.37, 0, 0.04), tejado(4.7, 1.25, 0.5, C.gunjo, PISO + 2.9, 0.8, 0.14, 18)),
  ];

  // El rincón del pergamino
  const papel = pintada(0.82, 1.5, (p) => {
    p.fillStyle = '#3b2fe0'; p.fillRect(0, 0, 0.82, 1.5); p.fillStyle = '#8f86ff'; for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { p.beginPath(); p.arc(x * 0.2 + (y % 2) * 0.1, y * 0.2, 0.035, 0, 7); p.fill(); }
    p.fillStyle = '#fffaf0'; p.fillRect(0.09, 0.2, 0.64, 1.08); escribir(p, '猫', 0.56, 0.41, 0.66, '#17123d'); p.fillStyle = '#f2452d'; p.fillRect(0.55, 1.08, 0.12, 0.12); escribir(p, '言', 0.09, 0.61, 1.145, '#ffffff');
  }, 300);
  papel.position.y = -0.8;
  const rollo = vivo(grupo(-2.15, PISO + 2.36, -2.26, 0, 1, papel, fundir(grupo(0, 0, 0, 0, 1, cil(0.03, 0.03, 0.96, C.tinta, 0, -0.48, 0).rotateZ(Math.PI / 2), tubo([[-0.3, 0, 0], [0, 0.2, -0.02], [0.3, 0, 0]], 0.012, C.sol))), grupo(0, -1.57, 0.02, 0, 1, fundir(grupo(0, 0, 0, 0, 1, cil(0.05, 0.05, 1, C.tinta, 0, -0.5, 0).rotateZ(Math.PI / 2), ...[-1, 1].map((l) => bola(0.065, C.sol, l * 0.52, 0, 0)))))));
  const rincon = [caja(1.7, 0.16, 0.62, VIGA, -2.06, PISO + 0.04, -2.06, 0.02), grupo(-1.42, PISO + 0.2, -2.02, 0, 1, torno([[0, 0], [0.1, 0], [0.15, 0.12], [0.08, 0.28], [0.1, 0.34]], C.menta), ...[[-0.1, 0.62], [0.06, 0.8], [0.16, 0.55]].map(([x, y]) => tubo([[0, 0.3, 0], [x * 0.5, y * 0.7, 0], [x, y, 0.02]], 0.012, C.pino)), ...[[-0.1, 0.62], [0.06, 0.8], [0.16, 0.55]].map(([x, y]) => bola(0.07, C.rosa, x, y, 0.03)))];

  // El mueble del bonsái, con libros, consola y altavoz
  const bonsai = vivo(grupo(1.72, PISO + 0.86, -1.98, 0, 1, fundir(grupo(0, 0, 0, 0.5, 0.46, pino())), fundir(grupo(0, 0, 0, 0, 1, caja(0.82, 0.2, 0.5, C.gunjo, 0, -0.14, 0, 0.05), caja(0.74, 0.05, 0.42, C.pino, 0, 0.03, 0, 0.02), ...[-0.3, 0.3].map((x) => caja(0.1, 0.05, 0.4, C.tinta, x, -0.17, 0, 0.01))))));
  const mueble = grupo(1.72, PISO + 0.05, -2, 0, 1, caja(1.5, 0.07, 0.6, VIGA, 0, 0.58, 0, 0.015), caja(1.5, 0.06, 0.6, VIGA, 0, 0, 0, 0.015), ...[-0.72, 0, 0.72].map((x) => caja(0.06, 0.6, 0.58, VIGA, x, 0, 0, 0.01)),
    ...[C.shu, C.sol, C.menta, C.rosa, C.gunjo, C.blanco].map((c, i) => { const l = caja(0.085, 0.36 + (i % 3) * 0.05, 0.4, c, -0.6 + i * 0.095, 0.06, 0.03, 0.01); if (i === 5) l.rotation.z = -0.12; return l; }), caja(0.5, 0.34, 0.08, C.tinta, 0.36, 0.12, 0.1, 0.03), caja(0.42, 0.26, 0.02, vidrio('#7fd8ff'), 0.36, 0.16, 0.145, 0.01), caja(0.24, 0.05, 0.2, C.tinta, 0.36, 0.06, 0.08, 0.01));

  // Puertas correderas que se abren al jardín
  const puerta = (x: number) => vivo(fundir(grupo(x, PISO, 0, 0, 1, caja(0.98, 2.06, 0.03, vidrio('#fff1c9'), 0, 0, 0, 0.005), ...[-0.47, -0.16, 0.16, 0.47].map((v) => caja(0.035, 2.06, 0.05, VIGA, v, 0, 0.005, 0.004)), ...[0, 0.5, 1, 1.5, 2.02].map((v) => caja(0.98, 0.035, 0.05, VIGA, 0, v, 0.005, 0.004)))));
  const puertas = [puerta(-0.6), puerta(0.4)];

  // La mesa con manta, donde se estudia
  const manta = [colcha(), caja(1.76, 0.1, 1.2, '#b5714a', 0, 0.42, 0, 0.03), caja(1.6, 0.012, 1.04, '#c98a5e', 0, 0.515, 0, 0.004)];
  const hoja = vivo(grupo(0, 0.045, 0, 0, 1, (() => { const h = pintada(0.4, 0.5, (p) => { p.fillStyle = '#fffaf0'; p.fillRect(0, 0, 0.4, 0.5); p.fillStyle = '#4b4590'; for (let i = 0; i < 5; i++) p.fillRect(0.06, 0.08 + i * 0.08, 0.28 - (i % 2) * 0.08, 0.018); }); h.rotation.x = -Math.PI / 2; h.position.x = 0.2; return h; })()));
  const libro = vivo(grupo(-0.12, 0.53, -0.05, 0.06, 1.12, fundir(grupo(0, 0, 0, 0, 1, caja(0.92, 0.02, 0.58, C.gunjo, 0, 0, 0, 0.006), ...[-0.21, 0.21].map((x) => caja(0.41, 0.035, 0.52, C.crema, x, 0.015, 0, 0.008)), ...[0, 1, 2, 3].map((i) => caja(0.26 - (i % 2) * 0.07, 0.003, 0.02, C.asfalto, 0.2, 0.05, -0.16 + i * 0.09, 0.001)), caja(0.24, 0.003, 0.2, C.rosa, -0.21, 0.05, -0.08, 0.001))), hoja));
  const naipe = (c: string, i: number) => { const g = pintada(0.3, 0.42, (p) => { p.fillStyle = '#ffffff'; p.fillRect(0, 0, 0.3, 0.42); p.strokeStyle = '#3b2fe0'; p.lineWidth = 0.02; p.strokeRect(0.02, 0.02, 0.26, 0.38); escribir(p, c, 0.2, 0.15, 0.215, '#17123d', '"Klee One"'); }, 300); g.rotation.x = -Math.PI / 2; return vivo(grupo(0.58, 0.575 + i * 0.02, 0.22, 0.2 - i * 0.12, 1, g, caja(0.3, 0.014, 0.42, C.gunjo, 0, -0.018, 0, 0.004))); };
  const naipes = ['水', '犬', '本', '猫'].map(naipe), monton = grupo(0.58, 0.525, 0.22, 0.24, 1, caja(0.31, 0.04, 0.43, C.gunjo, 0, 0, 0, 0.01));
  const vapor = [0, 1, 2].map(() => { const s = resplandor(C.blanco, 0.2); return vivo(s); });
  const mandarina = (x: number, y: number, z: number) => grupo(x, y, z, 0, 1, bola(0.1, plastico('#ff9a2e', 0.6)), bola(0.022, C.pino, 0, 0.095, 0));
  const estudiante = enCasa(), chica = vivo(estudiante.grupo); chica.scale.setScalar(1.62); chica.position.set(-0.05, -0.32, -0.92);
  const mesa = vivo(grupo(-0.15, PISO + 0.05, -0.15, 0, 1, fundir(grupo(0, 0, 0, 0, 1, ...manta, monton, grupo(-0.66, 0.525, 0.18, 0, 1, torno([[0, 0], [0.08, 0], [0.1, 0.05], [0.1, 0.17], [0.085, 0.17], [0.08, 0.05]], C.menta), cil(0.083, 0.083, 0.01, '#a8c94f', 0, 0.13, 0)), grupo(0.6, 0.525, -0.3, 0, 1, torno([[0, 0.02], [0.12, 0], [0.24, 0.12], [0.22, 0.13], [0.1, 0.03]], C.madera), mandarina(-0.08, 0.13, 0.03), mandarina(0.1, 0.13, 0.04), mandarina(0.01, 0.13, -0.1), mandarina(0.01, 0.27, 0)), grupo(-0.62, 0.53, -0.25, 0.7, 1, caja(0.03, 0.03, 0.36, C.sol, 0, 0, 0, 0.01), caja(0.03, 0.03, 0.05, C.rosa, 0, 0, 0.2, 0.01)))), libro, ...naipes, ...vapor, chica));

  // Suelo de la habitación: daruma, gata, lámpara y mochila
  const da = daruma(); da.grupo.scale.setScalar(0.92);
  const dondeDaruma = vivo(grupo(-2.05, PISO + 0.06, 0.72, 0.3, 1, da.grupo)), cojin = grupo(1.95, PISO + 0.05, 0.42, 0.15, 1, caja(1.12, 0.13, 0.95, de('tela', C.gunjo), 0, 0, 0, 0.06), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => bola(0.045, C.sol, x * 0.53, 0.06, z * 0.44)))), gata = dormida();
  gata.position.set(0, 0.1, 0); cojin.add(gata);
  const lampara = grupo(-2.55, PISO + 0.05, -1.35, 0, 1, caja(0.42, 0.06, 0.42, VIGA, 0, 0, 0, 0.01), caja(0.34, 0.72, 0.34, luz('#ffe2a3'), 0, 0.06, 0, 0.01), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => caja(0.035, 0.82, 0.035, VIGA, x * 0.18, 0, z * 0.18, 0.005))), ...[0.06, 0.42, 0.77].map((y) => caja(0.39, 0.03, 0.39, VIGA, 0, y, 0, 0.005)), resplandor('#ffd27a', 2.6, 0, 0.45, 0.2));
  const bolsa = grupo(1.95, PISO + 0.05, -1.1, -0.5, 1, caja(0.46, 0.56, 0.26, de('tela', C.sol), 0, 0, 0, 0.1), caja(0.34, 0.24, 0.1, de('tela', oscuro(C.sol, 0.8)), 0, 0.06, 0.15, 0.04), tubo([[-0.08, 0.54, 0], [0, 0.66, 0], [0.08, 0.54, 0]], 0.02, C.tinta));
  const campana = vivo(grupo(1.75, PISO + 2.52, -2.02, 0, 1, fundir(grupo(0, 0, 0, 0, 1, cil(0.006, 0.006, 0.34, C.tinta, 0, -0.14, 0, 6), torno([[0.1, -0.32], [0.14, -0.24], [0.12, -0.14], [0, -0.09]], vidrio('#8fe3ff')), cil(0.006, 0.006, 0.3, C.tinta, 0, -0.52, 0, 6), caja(0.13, 0.32, 0.012, C.rosa, 0, -0.82, 0, 0.003)))));

  // Jardín
  const cana = vivo(grupo(0, 0.42, 0, 0, 1, fundir(grupo(0, 0, 0, 0, 1, cil(0.055, 0.055, 0.8, C.pino, 0, -0.42, 0).rotateX(Math.PI / 2), cil(0.045, 0.045, 0.01, '#d8f0a0', 0, 0.375, 0).rotateX(Math.PI / 2)))));
  const fuente = vivo(grupo(3.25, 0, 0.75, 0.3, 1, cana, fundir(grupo(0, 0, 0, 0, 1, torno([[0, 0.02], [0.3, 0], [0.38, 0.1], [0.36, 0.26], [0.29, 0.26], [0.25, 0.16], [0, 0.14]], C.acera), cil(0.28, 0.28, 0.02, '#38c6ff', 0, 0.2, 0, 32), ...[-0.11, 0.11].map((x) => cil(0.03, 0.03, 0.55, C.madera, x, 0, -0.42)), tubo([[0, 0, -0.75], [0, 0.78, -0.75], [0, 0.76, -0.62]], 0.045, C.pino)))))
  cana.position.set(0, 0.45, -0.42);
  const bambu = [[-3.35, -1.2, 2.5], [-3.5, -0.75, 2.9], [-3.4, -0.2, 2.3], [-3.6, 0.2, 2.7]].map(([x, z, h], k) => grupo(x, 0, z, k, 1, cil(0.045, 0.055, h, '#5fc98d', 0, 0, 0, 12), ...Array.from({ length: 6 }, (_, i) => aro(0.052, 0.01, C.pino, 0, 0.3 + i * h * 0.15, 0).rotateX(Math.PI / 2)), ...Array.from({ length: 9 }, (_, i) => { const l = bola(0.05, '#2aa57c', Math.sin(i * 2.3) * 0.2, h * 0.5 + i * h * 0.055, Math.cos(i * 2.3) * 0.2); l.scale.set(0.5, 0.35, 3.6); l.rotation.set(0.5, i * 2.3, 0); return l; })));
  const zapatilla = (x: number) => grupo(x, 0.16, 2.42, 0.08, 1, caja(0.13, 0.05, 0.32, C.blanco, 0, 0, 0, 0.025), caja(0.12, 0.09, 0.24, C.rosa, 0, 0.04, -0.03, 0.04));
  const piezas = [
    suelo(radio, C.hierba, C.hierba, C.gunjo), ...obra, rollo, ...rincon, bonsai, mueble, grupo(0, 0, -2.33, 0, 1, puertas[0]), grupo(0, 0, -2.4, 0, 1, puertas[1]), mesa, dondeDaruma, cojin, lampara, bolsa, campana,
    grupo(-0.35, 0, -3.2, 0, 0.42, torii()), fuente, ...bambu, grupo(-2.45, 0, 2.75, 0.4, 0.62, cerezo()), grupo(3.15, 0, -0.75, -0.25, 1.05, maquina(C.shu)),
    caja(0.95, 0.16, 0.5, C.acera, 0.55, 0, 2.42, 0.07), zapatilla(0.4), zapatilla(0.6), ...[[0.75, 3.02], [0.4, 3.45]].map(([x, z]) => cil(0.27, 0.3, 0.05, C.acera, x, 0, z, 20)),
  ];

  // Luz cálida de dentro. Su alcance crece con el tamaño al que se dibuje la isla
  const calor = vivo(new THREE.PointLight('#ffb765', 0, 1, 2)), talla = new THREE.Vector3(); calor.position.set(-0.4, PISO + 2.15, 0.1);

  const papelitos = vivo(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.06), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 48)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < 48; i++) papelitos.setColorAt(i, new THREE.Color([C.sol, C.rosa, C.menta, C.blanco, C.gunjo][i % 5]));
  papelitos.frustumCulled = false; papelitos.position.set(-2.05, PISO + 1, 0.72); papelitos.userData.hoja = true;
  da.falta.visible = false;

  return {
    piezas: [...piezas, calor, papelitos] as THREE.Object3D[],
    gesto(g: Gesto) { eco[g] = ahora; if (g === 'cumplida') cumplida = true; if (g === 'pendiente') cumplida = false; },
    animar(t: number) {
      ahora = t;
      const w = calor.getWorldScale(talla).x; calor.distance = 7.5 * w; calor.intensity = (2 + ambiente.noche * 26) * w * w;
      // Ella lee, mira a cámara de vez en cuando y parpadea
      const mira = suave(t % 11, 6.6, 7.2) * (1 - suave(t % 11, 9.4, 10)), lee = desde(t, 'leccion');
      estudiante.cintura.rotation.x = 0.13 - mira * 0.1 + Math.sin(t * 1.4) * 0.012; estudiante.cabeza.rotation.set(0.34 - mira * 0.4, mira * 0.42 + Math.sin(t * 0.6) * 0.06, mira * Math.sin(t * 2) * 0.06);
      estudiante.ojos.scale.y = t % 3.7 < 0.12 ? 0.1 : 1;
      const pasa = Math.min((t % 11) / 1.1, 1), pagina = lee < 1.1 ? lee / 1.1 : pasa; hoja.rotation.z = suave(pagina, 0, 1) * Math.PI; hoja.visible = pagina < 1; libro.position.y = 0.53 + (lee < 1 ? Math.sin(lee * Math.PI) * 0.22 : 0);
      // Repaso: las tarjetas saltan una tras otra y dan la vuelta
      const r = desde(t, 'repaso'); naipes.forEach((n, i) => { const f = THREE.MathUtils.clamp((r - i * 0.14) / 1.1, 0, 1), a = Math.sin(f * Math.PI); n.position.set(0.58 + a * (i - 1.5) * 0.34, 0.575 + i * 0.02 + a * (0.75 + i * 0.05), 0.22 + a * 0.1); n.rotation.set(a * 1.05, 0.2 - i * 0.12, suave(f, 0, 1) * Math.PI * 2); });
      const p = desde(t, 'palabra'); rollo.rotation.x = Math.sin(t * 0.9) * 0.012; rollo.rotation.z = Math.sin(t * 0.7) * 0.01 + (p < 1.6 ? Math.sin(p * 9) * 0.1 * Math.exp(-p * 2) : 0);
      const b = desde(t, 'racha'), estira = b < 1.4 ? Math.sin(b * 8) * Math.exp(-b * 2.6) : 0; bonsai.scale.set(1 - estira * 0.1, 1 + estira * 0.22, 1 - estira * 0.1); bonsai.rotation.z = Math.sin(t * 0.8) * 0.012;
      // El daruma siempre vuelve a ponerse de pie
      const k = Math.min(desde(t, 'meta'), desde(t, 'cumplida'), desde(t, 'pendiente'), (t + 3) % 9); da.grupo.rotation.z = Math.sin(k * 7) * 0.42 * Math.exp(-k * 1.3); da.grupo.rotation.x = Math.cos(k * 7) * 0.1 * Math.exp(-k * 1.6);
      const c = desde(t, 'cumplida'); da.falta.visible = cumplida; da.falta.scale.setScalar(cumplida ? 0.001 + suave(c, 0.1, 0.4) : 0.001); dondeDaruma.position.y = PISO + 0.06 + (c < 0.7 ? Math.sin((c / 0.7) * Math.PI) * 0.5 : 0);
      for (let i = 0; i < 48; i++) { const a = i * 2.4, w = 0.7 + (i % 7) * 0.16, u = Math.min(c, 2.4), z = c < 2.4 ? 1 - suave(u, 1.5, 2.4) : 0; v.set(Math.sin(a) * w * (1 - Math.exp(-u * 2.6)) * 1.3, u * (3.1 + (i % 5) * 0.35) * Math.exp(-u * 0.9) - u * u * 0.55, Math.cos(a) * w * (1 - Math.exp(-u * 2.6))); m4.compose(v, q.setFromEuler(e.set(t * 5 + i, t * 4 + i * 2, i)), s.setScalar(Math.max(z, 0.0001))); papelitos.setMatrixAt(i, m4); }
      papelitos.instanceMatrix.needsUpdate = true;
      gata.scale.set(1, 1 + Math.sin(t * 1.7) * 0.035, 1);
      const abre = suave(t % 14, 1, 3.4) * (1 - suave(t % 14, 10.5, 12.8)); puertas[0].position.x = -abre * 0.86; puertas[1].position.x = abre * 0.9 - 0.02;
      campana.rotation.set(Math.sin(t * 1.9) * 0.1, 0, Math.sin(t * 1.4 + 1) * 0.14);
      // La caña se llena, vuelca y golpea la piedra
      const f = (t % 5) / 5; cana.rotation.x = -0.32 + suave(f, 0.72, 0.8) * 0.75 - suave(f, 0.86, 0.9) * 0.75 + (f > 0.9 ? Math.sin((f - 0.9) * 90) * 0.05 * (1 - f) * 10 : 0);
      vapor.forEach((h, i) => { const u = (t * 0.32 + i / 3) % 1; h.position.set(-0.66 + Math.sin(t + i * 2) * 0.04, 0.72 + u * 0.55, 0.18); h.scale.setScalar(0.12 + u * 0.28); });
    },
  };
}
