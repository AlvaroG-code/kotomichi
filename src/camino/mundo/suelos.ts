/** Suelos pintados: cada parada pisa algo que tiene que ver con lo que se aprende en ella. */
import * as THREE from 'three';
import { ligero } from './equipo';
import { C } from './piezas';

type Lapiz = CanvasRenderingContext2D;
interface Suelo { pintar: (p: Lapiz) => void; canto: string; rugosidad: number; /** Zonas mojadas, más brillantes. */ mojado?: (p: Lapiz) => void }

/** Píxeles por unidad: 2048 de lado en una isla de radio 4, y 1280 en el móvil. */
const PX = ligero ? 160 : 256, azar = (n: number, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const moteado = (p: Lapiz, r: number, claro: string, oscura: string, n = 5200) => { for (let i = 0; i < n; i++) { p.fillStyle = i % 2 ? claro : oscura; p.globalAlpha = 0.12 + azar(i, 3) * 0.3; const t = 0.012 + azar(i, 4) * 0.022; p.fillRect((azar(i, 1) - 0.5) * 2 * r, (azar(i, 2) - 0.5) * 2 * r, t, t); } p.globalAlpha = 1; };
const linea = (p: Lapiz, puntos: [number, number][], ancho: number, c: string, trazos: number[] = []) => { p.strokeStyle = c; p.lineWidth = ancho; p.lineJoin = p.lineCap = 'round'; if (trazos.length) p.lineCap = 'butt'; p.setLineDash(trazos); p.beginPath(); puntos.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.stroke(); p.setLineDash([]); };
const letrero = (p: Lapiz, c: string, x: number, y: number, tam: number, tinta: string, estira = 1) => { p.save(); p.translate(x, y); p.scale(1, estira); p.fillStyle = tinta; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `${tam}px "Dela Gothic One"`; p.fillText(c, 0, 0); p.restore(); };
const redondo = (p: Lapiz, x: number, y: number, w: number, h: number, r: number, c: string) => { p.fillStyle = c; p.beginPath(); p.roundRect(x, y, w, h, r); p.fill(); };
const charco = (p: Lapiz, x: number, y: number, w: number, h: number, c: string) => { p.fillStyle = c; p.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, k = 1 + Math.sin(a * 3 + x) * 0.16 + Math.sin(a * 5 + y) * 0.08; p.lineTo(x + Math.cos(a) * w * k, y + Math.sin(a) * h * k); } p.fill(); };
const CHARCOS = [[-2.5, 2.3, 0.62, 0.34], [0.55, 3, 0.8, 0.3], [2.3, 2.75, 0.4, 0.22], [-0.6, 1.95, 0.45, 0.2], [3.3, 0.6, 0.3, 0.4]] as const;

const SUELOS: Record<string, Suelo> = {
  /** Aparcamiento de la tienda: plazas, franja de aviso y el «para» de las calles japonesas. */
  aparcamiento: { canto: '#5d57a3', rugosidad: 0.85, pintar(p) {
    p.fillStyle = '#4c4688'; p.fillRect(-4, -4, 8, 8); moteado(p, 4, '#8f88cf', '#2b2458');
    linea(p, [[-3.9, -0.4], [-3.2, 0.3], [-3.3, 1.2], [-2.7, 1.9]], 0.02, '#3a3470'); linea(p, [[1.1, 3.9], [1.4, 3.2], [2, 3], [2.2, 2.6]], 0.02, '#3a3470');
    redondo(p, -2.25, 1.17, 4.5, 0.34, 0.02, '#ffc71f'); for (let x = 0; x < 26; x++) for (let y = 0; y < 2; y++) { p.fillStyle = '#d99e00'; p.beginPath(); p.arc(-2.1 + x * 0.168, 1.26 + y * 0.16, 0.043, 0, 7); p.fill(); }
    for (const x of [-3.05, -1.75, 1.75, 3.05]) linea(p, [[x, 1.85], [x, 3.7]], 0.09, '#ffffff'); linea(p, [[-3.05, 1.85], [-1.75, 1.85]], 0.09, '#ffffff'); linea(p, [[1.75, 1.85], [3.05, 1.85]], 0.09, '#ffffff');
    [...'とまれ'].forEach((c, i) => letrero(p, c, -0.72 + i * 0.72, 3.02, 0.66, '#ffffff', 1.35)); linea(p, [[-1.25, 3.64], [1.25, 3.64]], 0.11, '#ffffff');
    moteado(p, 4, '#4c4688', '#4c4688', 2600);
  } },
  /** Un plano desplegado: parque, río, avenida y la ruta marcada en rojo. */
  plano: { canto: '#f0d9ac', rugosidad: 0.8, pintar(p) {
    p.fillStyle = '#fdf1d6'; p.fillRect(-4, -4, 8, 8);
    for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) if (azar(i + 9, j + 5) > 0.3) redondo(p, i + 0.12, j + 0.12, 0.78, 0.78, 0.08, ['#f6dfb6', '#fbd6cd', '#e6dcf8'][Math.floor(azar(i, j + 20) * 3)]);
    for (let i = -4; i <= 4; i++) { linea(p, [[i, -4], [i, 4]], 0.15, '#ffffff'); linea(p, [[-4, i], [4, i]], 0.15, '#ffffff'); }
    redondo(p, -3.6, 1.95, 2.95, 2.1, 0.35, '#9be3b1'); for (let i = 0; i < 16; i++) { p.fillStyle = '#5fc98d'; p.beginPath(); p.arc(-3.3 + azar(i, 7) * 2.4, 2.2 + azar(i, 8) * 1.5, 0.09 + azar(i, 9) * 0.06, 0, 7); p.fill(); } linea(p, [[-3.4, 3.3], [-2.4, 2.9], [-1.55, 3], [-0.8, 2.5]], 0.1, '#fdf1d6');
    const rio: [number, number][] = [[4.2, 2.1], [3.3, 2.6], [2.7, 3.2], [2.5, 4.2]]; linea(p, rio, 0.72, '#5bbcf2'); linea(p, rio, 0.6, '#8fd8ff');
    linea(p, [[-4, 1.3], [4, 1.3]], 1.5, '#e8a92c'); linea(p, [[0.2, 1.3], [0.2, 4]], 1.32, '#e8a92c'); linea(p, [[-4, 1.3], [4, 1.3]], 1.38, '#ffd873'); linea(p, [[0.2, 1.3], [0.2, 4]], 1.2, '#ffd873'); linea(p, [[-4, 1.3], [-0.6, 1.3]], 0.05, '#ffffff', [0.24, 0.18]); linea(p, [[1, 1.3], [4, 1.3]], 0.05, '#ffffff', [0.24, 0.18]);
    for (let i = 0; i < 6; i++) { redondo(p, -0.36 + i * 0.2, 2.16, 0.11, 0.55, 0.01, '#ffffff'); }
    linea(p, [[-0.62, 2.92], [-0.62, 2.3], [-0.62, 0.28], [0.75, 0.28]], 0.13, '#f2452d', [0.2, 0.11]);
    // Dobleces del papel
    for (const x of [-2, 0, 2]) { const g = p.createLinearGradient(x - 0.2, 0, x + 0.2, 0); g.addColorStop(0, '#8a5a2000'); g.addColorStop(0.49, '#8a5a2038'); g.addColorStop(0.51, '#ffffff66'); g.addColorStop(1, '#ffffff00'); p.fillStyle = g; p.fillRect(x - 0.2, -4, 0.4, 8); }
    p.save(); p.translate(1.75, 3.05); for (let i = 0; i < 4; i++) { p.rotate(Math.PI / 2); p.fillStyle = i === 3 ? '#f2452d' : '#17123d'; p.beginPath(); p.moveTo(0, -0.42); p.lineTo(0.1, -0.08); p.lineTo(-0.1, -0.08); p.fill(); } p.restore(); letrero(p, '北', 1.75, 2.42, 0.28, '#17123d');
    p.strokeStyle = '#3b2fe0'; p.lineWidth = 0.09; p.beginPath(); p.arc(0, 0, 3.72, 0, 7); p.stroke();
  } },
  /** Callejón de adoquines recién llovido, con la luz de los faroles encima. */
  callejon: { canto: '#4b4590', rugosidad: 0.62, pintar(p) {
    p.fillStyle = '#1f1948'; p.fillRect(-4, -4, 8, 8);
    for (let j = 0; j < 31; j++) for (let i = -1; i < 22; i++) { const n = i * 31 + j * 7, w = 0.4; redondo(p, -4 + i * w + (j % 2) * w * 0.5 + 0.018, -4 + j * 0.26 + 0.018, w - 0.036 - azar(n) * 0.02, 0.224, 0.07, `hsl(${246 + azar(n, 2) * 14} ${30 + azar(n, 3) * 12}% ${33 + azar(n, 4) * 17}%)`); }
    moteado(p, 4, '#b9b2ee', '#1f1948', 3000);
    redondo(p, -4, 3.02, 8, 0.2, 0, '#2b2458'); for (let i = 0; i < 34; i++) redondo(p, -3.95 + i * 0.24, 3.05, 0.17, 0.14, 0.03, '#8a84c4');
    for (const [x, y, w, h] of CHARCOS) { charco(p, x, y, w * 1.12, h * 1.18, '#1f194877'); charco(p, x, y, w, h, '#5a54b0'); charco(p, x - w * 0.1, y - h * 0.15, w * 0.7, h * 0.55, '#8c84dc'); }
    p.globalCompositeOperation = 'lighter';
    for (const [x, y, r, c] of [[-1.9, 1.7, 1.2, '#b0301c'], [-1.05, 1.9, 1.2, '#a06a00'], [-0.2, 1.7, 1.2, '#b0301c'], [0.65, 1.9, 1.2, '#a06a00'], [2.9, 0.1, 1.1, '#0c6f68']] as const) { const g = p.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `${c}aa`); g.addColorStop(1, `${c}00`); p.fillStyle = g; p.fillRect(-4, -4, 8, 8); }
    p.globalCompositeOperation = 'source-over';
  }, mojado(p) { p.fillStyle = 'rgb(0,235,0)'; p.fillRect(-4, -4, 8, 8); for (let i = 0; i < 60; i++) charco(p, (azar(i, 11) - 0.5) * 8, (azar(i, 12) - 0.5) * 8, 0.3, 0.2, 'rgb(0,130,0)'); for (const [x, y, w, h] of CHARCOS) charco(p, x, y, w, h, 'rgb(0,18,0)'); } },
  /** Calendario: un día por baldosa. El sábado va en azul y el domingo en rojo, como en Japón. */
  calendario: { canto: '#ffc4da', rugosidad: 0.5, pintar(p) {
    p.fillStyle = '#ff9dc4'; p.fillRect(-4, -4, 8, 8); let n = 0; const L = 0.86;
    for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) {
      const x = 0.08 + i * L, y = -4.1 + j * L, dia = n++ % 7;
      redondo(p, x, y + 0.04, L - 0.07, L - 0.07, 0.1, '#d95f93'); redondo(p, x, y, L - 0.07, L - 0.07, 0.1, i === 1 && j === 8 ? '#ffe27a' : '#fffaf4'); redondo(p, x, y, L - 0.07, 0.12, 0.05, dia === 6 ? '#f2452d' : dia === 5 ? '#3b2fe0' : '#c9c3ec');
      letrero(p, '月火水木金土日'[dia], x + 0.395, y + 0.46, 0.46, dia === 6 ? '#f2452d' : dia === 5 ? '#3b2fe0' : '#17123d');
      if (i === 1 && j === 8) { p.strokeStyle = '#f2452d'; p.lineWidth = 0.045; p.beginPath(); p.ellipse(x + 0.4, y + 0.46, 0.34, 0.29, -0.2, 0.3, 6.9); p.stroke(); }
    }
  } },
  /** Suelo brillante a cuadros, de restaurante de barrio. */
  cuadros: { canto: '#8fded3', rugosidad: 0.2, pintar(p) {
    p.fillStyle = '#fff8ea'; p.fillRect(-4, -4, 8, 8); p.save(); p.rotate(Math.PI / 4); const L = 0.56;
    for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) { if ((i + j) % 2) redondo(p, i * L, j * L, L, L, 0, '#35cdbd'); p.strokeStyle = '#17123d18'; p.lineWidth = 0.018; p.strokeRect(i * L, j * L, L, L); }
    p.restore(); p.strokeStyle = C.shu; p.lineWidth = 0.16; p.beginPath(); p.arc(0, 0, 3.66, 0, 7); p.stroke();
  } },
};

/** Disco (o media luna, por el lado moderno) con el suelo pintado. `canto` es el color de su borde. */
export const cantoDe = (id: string) => SUELOS[id].canto;
export function pavimento(id: string, r: number, media = false) {
  const { pintar, mojado, rugosidad } = SUELOS[id];
  // La media luna solo pinta su mitad del lienzo, que ocupa la mitad de memoria
  const lienzo = (f: (p: Lapiz) => void, px: number, color: boolean) => {
    const l = document.createElement('canvas'), lado = r * 2 * px; l.width = media ? lado / 2 : lado; l.height = lado;
    const p = l.getContext('2d')!; p.scale(px * (r / 4), px * (r / 4)); p.translate(media ? 0 : 4, 4); f(p);
    const t = new THREE.CanvasTexture(l); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
    return t;
  };
  const geo = new THREE.CircleGeometry(r * 0.962, 96, media ? -Math.PI / 2 : 0, media ? Math.PI : Math.PI * 2).rotateX(-Math.PI / 2), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, media ? p.getX(i) / r : p.getX(i) / (r * 2) + 0.5, 0.5 - p.getZ(i) / (r * 2));
  const material = new THREE.MeshStandardMaterial({ map: lienzo(pintar, PX, true), roughness: mojado ? 1 : rugosidad, roughnessMap: mojado ? lienzo(mojado, PX / 4, false) : null });
  // Vistos de lado, los dibujos salían borrosos: se elige una copia más nítida de la textura
  material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -1.0);'); };
  material.customProgramCacheKey = () => 'pavimento';
  const m = new THREE.Mesh(geo, material);
  m.position.y = 0.004; m.receiveShadow = true;
  return m;
}
