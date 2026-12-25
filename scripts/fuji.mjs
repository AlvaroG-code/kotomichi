/**
 * Esculpe el monte Fuji y guarda el resultado en public/fuji. Solo hay que ejecutarlo si se cambia la montaña:
 *   npm run fuji
 * Parte de un cono cóncavo, deja caer miles de gotas de lluvia que arrastran tierra ladera abajo
 * (así se abren los barrancos) y después pinta roca, bosque, senda y nieve según el relieve que ha quedado.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const N = 512, FINO = 1024, MALLA = 257, PROPORCION = 2.9 / 3.4, CRATER = 0.12;
const salida = join(import.meta.dirname, '../public/fuji');

let s = 20251225;
const azar = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tabla = Float32Array.from({ length: 65536 }, azar);
const paso = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;
const celda = (i, j) => tabla[((j & 255) << 8) | (i & 255)];
function ruido(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = paso(x - i, 0, 1), v = paso(y - j, 0, 1);
  return mezcla(mezcla(celda(i, j), celda(i + 1, j), u), mezcla(celda(i, j + 1), celda(i + 1, j + 1), u), v);
}
const nube = (x, y, octavas = 5) => { let t = 0, a = 0.5, m = 0; for (let o = 0; o < octavas; o++) { t += ruido(x + o * 37.1, y + o * 17.7) * a; m += a; a *= 0.5; x *= 2.03; y *= 2.03; } return t / m; };
/** Distancia al punto más cercano de una rejilla desordenada: sirve para copas de árbol y piedras sueltas. */
function copas(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let d = 9, id = 0;
  for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const a = celda(i + p, j + q), b = celda(i + p + 91, j + q + 53), l = (i + p + a - x) ** 2 + (j + q + b - y) ** 2; if (l < d) { d = l; id = celda(i + p + 13, j + q + 201); } }
  return [Math.sqrt(d), id];
}
/** Lee una rejilla de lado n en un punto cualquiera, de -1 a 1. */
const leer = (g, n, x, z) => {
  const px = Math.min(n - 1.001, Math.max(0, (x * 0.5 + 0.5) * (n - 1))), pz = Math.min(n - 1.001, Math.max(0, (z * 0.5 + 0.5) * (n - 1))), i = px | 0, j = pz | 0, u = px - i, v = pz - j, k = j * n + i;
  return mezcla(mezcla(g[k], g[k + 1], u), mezcla(g[k + n], g[k + n + 1], u), v);
};

// 1. La montaña antes de la lluvia
const HOEI = { a: 0.98, d: 0.4 };
const h = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = (i / (N - 1)) * 2 - 1, z = (j / (N - 1)) * 2 - 1, d = Math.hypot(x, z), a = Math.atan2(x, z);
  const r = d * (1 + (nube(x * 2.2 + 9, z * 2.2 + 4, 3) - 0.5) * 0.16 * d), v = Math.max(0, (r - CRATER) / (1 - CRATER));
  let y = v < 1 ? 0.45 * (1 - v) ** 1.35 + 0.55 * (1 - v) ** 2.7 : 0;
  // Coladas de lava antiguas: lomos anchos que bajan desde la cima
  const lomo = 1 - Math.abs(ruido(Math.cos(a) * 5 + 40 + d * 1.2, Math.sin(a) * 5 + 40) * 2 - 1);
  y += (lomo - 0.5) * 0.05 * paso(v, 0.02, 0.3) * (1 - paso(v, 0.6, 0.95)) + (nube(x * 14, z * 14) - 0.5) * 0.028 * (1 - paso(v, 0.75, 1));
  // Borde del cráter, con sus picos, y el hoyo de dentro
  const pico = nube(Math.cos(a) * 2.6 + 7, Math.sin(a) * 2.6 + 7, 4);
  y += (pico - 0.48) * 0.1 * Math.exp(-(((r - CRATER) / 0.05) ** 2));
  if (r < CRATER) y -= 0.15 * (1 - paso(r, CRATER * 0.25, CRATER * 1.02));
  // El cráter lateral de Hōei: hoyo, labio inferior y su lengua de escoria
  const hx = x - Math.sin(HOEI.a) * HOEI.d, hz = z - Math.cos(HOEI.a) * HOEI.d, hd = Math.hypot(hx, hz) + (nube(x * 9 + 3, z * 9, 3) - 0.5) * 0.05;
  y += -0.075 * Math.exp(-((hd / 0.06) ** 2)) + 0.026 * Math.exp(-(((hd - 0.092) / 0.026) ** 2));
  h[j * N + i] = y;
}

const antes = h.slice();

// 2. La lluvia: cada gota baja por donde más pendiente hay, arranca material y lo suelta al frenar
const agua = new Float32Array(N * N), pincel = [];
for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const w = Math.max(0, 2.3 - Math.hypot(p, q)); if (w) pincel.push([q * N + p, w]); }
const total = pincel.reduce((t, [, w]) => t + w, 0);
const ESCALA = N * 0.42;
for (let gota = 0; gota < 230000; gota++) {
  const a = azar() * Math.PI * 2, d = 0.1 + azar() ** 0.8 * 0.72;
  let x = (Math.sin(a) * d * 0.5 + 0.5) * (N - 1), z = (Math.cos(a) * d * 0.5 + 0.5) * (N - 1), dx = 0, dz = 0, vel = 1, vol = 1, carga = 0;
  for (let n = 0; n < 70; n++) {
    const i = x | 0, j = z | 0; if (i < 3 || j < 3 || i > N - 5 || j > N - 5) break;
    const u = x - i, v = z - j, k = j * N + i, nw = h[k], ne = h[k + 1], sw = h[k + N], se = h[k + N + 1];
    const gx = ((ne - nw) * (1 - v) + (se - sw) * v) * ESCALA, gz = ((sw - nw) * (1 - u) + (se - ne) * u) * ESCALA, y = mezcla(mezcla(nw, ne, u), mezcla(sw, se, u), v);
    dx = dx * 0.08 - gx * 0.92; dz = dz * 0.08 - gz * 0.92;
    const l = Math.hypot(dx, dz); if (l < 1e-5) break;
    dx /= l; dz /= l; x += dx; z += dz;
    agua[k] += vol;
    const i2 = x | 0, j2 = z | 0, u2 = x - i2, v2 = z - j2, k2 = j2 * N + i2, y2 = mezcla(mezcla(h[k2], h[k2 + 1], u2), mezcla(h[k2 + N], h[k2 + N + 1], u2), v2), sube = (y2 - y) * ESCALA;
    const cabe = Math.max(-sube, 0.01) * vel * vol * 3.2;
    if (carga > cabe || sube > 0) {
      const deja = sube > 0 ? Math.min(sube, carga) : (carga - cabe) * 0.25; carga -= deja;
      const q = deja / ESCALA; h[k] += q * (1 - u) * (1 - v); h[k + 1] += q * u * (1 - v); h[k + N] += q * (1 - u) * v; h[k + N + 1] += q * u * v;
    } else {
      const quita = Math.min((cabe - carga) * 0.16, -sube); carga += quita;
      for (const [o, w] of pincel) h[k + o] -= (quita / ESCALA) * (w / total);
    }
    vel = Math.sqrt(Math.max(0, vel * vel - sube * 3)); vol *= 0.985;
  }
}
const suavizar = (g, n, radio) => { // media en caja, dos pasadas
  let a = g; for (let pasada = 0; pasada < 2; pasada++) for (const salto of [1, n]) { const b = new Float32Array(n * n); for (let j = 0; j < n; j++) { let t = 0; const en = (i) => a[salto === 1 ? j * n + Math.min(n - 1, Math.max(0, i)) : Math.min(n - 1, Math.max(0, i)) * n + j]; for (let i = -radio; i <= radio; i++) t += en(i); for (let i = 0; i < n; i++) { b[salto === 1 ? j * n + i : i * n + j] = t / (radio * 2 + 1); t += en(i + radio + 1) - en(i - radio); } } a = b; } return a;
};
// La lluvia también rebaja la montaña entera: se le devuelve la silueta y se conservan los barrancos
const gastada = suavizar(h, N, 13), entera = suavizar(antes, N, 13);
for (let k = 0; k < h.length; k++) h[k] += entera[k] - gastada[k];

// 3. Detalle fino: riscos arriba, piedra suelta en medio y copas de árbol abajo
const cauce = suavizar(agua.map((v) => Math.log1p(v)), N, 1); let mayor = 0; for (const v of cauce) mayor = Math.max(mayor, v);
const fino = new Float32Array(FINO * FINO), bosqueEn = new Float32Array(FINO * FINO), tonoCopa = new Float32Array(FINO * FINO);
for (let j = 0; j < FINO; j++) for (let i = 0; i < FINO; i++) {
  const x = (i / (FINO - 1)) * 2 - 1, z = (j / (FINO - 1)) * 2 - 1, y = leer(h, N, x, z), k = j * FINO + i;
  const manchas = nube(x * 7 + 60, z * 7 + 20, 5) - 0.5, bosque = 1 - paso(y + manchas * 0.24, 0.125, 0.165);
  const [d, id] = copas(x * 88, z * 88);
  bosqueEn[k] = bosque; tonoCopa[k] = id * 0.6 + (1 - Math.min(1, d)) * 0.4;
  const risco = Math.abs(nube(x * 46, z * 46, 4) - 0.5) * 2;
  fino[k] = y + (1 - bosque) * ((risco - 0.3) * 0.0075 * paso(y, 0.1, 0.5) + (nube(x * 120, z * 120, 2) - 0.5) * 0.0035) + bosque * Math.max(0, 1 - d * 1.25) * 0.011 * paso(Math.hypot(x, z), 1.0, 0.93);
}
const cerca = suavizar(fino, FINO, 5), lejos = suavizar(fino, FINO, 22);

// La senda en zigzag, desde la escalera hasta el borde del cráter
const senda = Array.from({ length: 15 }, (_, i) => { const t = i / 14, d = mezcla(0.76, CRATER + 0.015, t); return [((i % 2 ? 1 : -1) * mezcla(0.07, 0.022, t) + Math.sin(t * 5) * 0.03) * (i ? 1 : 0), d]; });
const aSenda = (x, z) => { let m = 9; for (let i = 0; i < senda.length - 1; i++) { const [ax, az] = senda[i], [bx, bz] = senda[i + 1], ux = bx - ax, uz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return m; };

// 4. Pintura y normales
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), P = Object.fromEntries(Object.entries({ honda: '#2c2562', roca: '#51488f', clara: '#8c80bd', escoria: '#8a4f6b', ceniza: '#6d5f9e', pino: '#0f5f4c', abeto: '#1f8a66', brote: '#57b97c', prado: '#56cf90', nieve: '#ffffff', azulada: '#c2cdf6', senda: '#d9c8c4' }).map(([n, c]) => [n, rgb(c)]));
const color = Buffer.alloc(FINO * FINO * 3), normal = Buffer.alloc(FINO * FINO * 3), T = 2 / (FINO - 1);
for (let j = 0; j < FINO; j++) for (let i = 0; i < FINO; i++) {
  const k = j * FINO + i, x = i * T - 1, z = j * T - 1, d = Math.hypot(x, z), y = fino[k], iz = Math.max(0, i - 1), de = Math.min(FINO - 1, i + 1), ar = Math.max(0, j - 1), ab = Math.min(FINO - 1, j + 1);
  const gx = ((fino[j * FINO + de] - fino[j * FINO + iz]) / ((de - iz) * T)) * PROPORCION, gz = ((fino[ab * FINO + i] - fino[ar * FINO + i]) / ((ab - ar) * T)) * PROPORCION, l = Math.hypot(gx, 1, gz);
  normal[k * 3] = Math.round((-gx / l * 0.5 + 0.5) * 255); normal[k * 3 + 1] = Math.round((0.5 / l + 0.5) * 255); normal[k * 3 + 2] = Math.round((-gz / l * 0.5 + 0.5) * 255);
  const hondoFino = (cerca[k] - y) * 130, hondo = (lejos[k] - y) * 34, rio = leer(cauce, N, x, z) / mayor, n = nube(x * 24, z * 24, 4), grano = nube(x * 150, z * 150, 2), pend = Math.hypot(gx, gz);
  const c = [...P.roca], pon = (q, t) => { t = Math.min(1, Math.max(0, t)); for (let e = 0; e < 3; e++) c[e] += (P[q][e] - c[e]) * t; };
  pon('ceniza', paso(n, 0.42, 0.66) * 0.7);
  const vetas = ruido(y * 90 + nube(x * 6, z * 6, 3) * 5, 3); // capas de lava
  pon('honda', paso(vetas, 0.62, 0.86) * 0.5 * paso(pend, 0.55, 0.95));
  pon('clara', paso(-hondo, 0.06, 0.6) * 0.75 + paso(-hondoFino, 0.15, 0.9) * 0.35);
  pon('honda', paso(hondo, 0.05, 0.6) * 0.8 + paso(hondoFino, 0.2, 1) * 0.35);
  const hx = x - Math.sin(HOEI.a) * HOEI.d, hz = z - Math.cos(HOEI.a) * HOEI.d, hoei = Math.hypot(hx, hz), lengua = paso(0.3 - Math.abs(hx * Math.cos(HOEI.a) - hz * Math.sin(HOEI.a)) * 2.2, 0, 0.25) * paso(d, HOEI.d, HOEI.d + 0.06) * (1 - paso(d, 0.62, 0.8));
  pon('escoria', Math.max(1 - paso(hoei + (n - 0.5) * 0.08, 0.05, 0.12), lengua * 0.5, paso(nube(x * 5 + 80, z * 5, 3), 0.55, 0.75) * 0.55 * paso(0.62 - y, 0, 0.2)) * (0.75 + grano * 0.4));
  // Bosque: hierba rala en la frontera y copas sueltas, cada una con su tono
  const b = bosqueEn[k];
  pon('brote', paso(b, 0.02, 0.5) * 0.7);
  pon('pino', b); pon('abeto', b * paso(tonoCopa[k], 0.35, 0.85) * 0.8);
  pon('pino', b * paso(hondoFino, 0, 0.5) * 0.8);
  // La senda se ve sobre la roca y se pierde entre los árboles
  pon('senda', (1 - paso(aSenda(x, z), 0.0018, 0.0055)) * 0.8);
  // Nieve: se agarra en los barrancos y no aguanta en los riscos
  const cota = 0.53 - Math.min(0.2, Math.max(-0.12, hondo * 0.24)) - rio * 0.16 + (nube(x * 9 + 5, z * 9 + 5, 4) - 0.5) * 0.3 + (n - 0.5) * 0.1, risco = paso(-hondoFino, 0.45, 1.1) * paso(pend, 0.8, 1.3) * (1 - paso(y, 0.78, 0.98) * 0.6), nieve = paso(y, cota, cota + 0.028) * (1 - risco * mezcla(0.75, 0.25, paso(y, 0.45, 0.75))) * (1 - (1 - paso(hoei + (n - 0.5) * 0.08, 0.04, 0.09)) * 0.85);
  pon('nieve', nieve);
  pon('azulada', nieve * (paso(hondo, 0.08, 0.7) * 0.6 + paso(hondoFino, 0.25, 1.1) * 0.35));
  // Al pie se funde con la hierba de la isla
  pon('prado', paso(d + (n - 0.5) * 0.1, 0.9, 0.975));
  const luz = (0.9 + grano * 0.2) * (1 - 0.3 * paso(hondo, 0.1, 1) * (1 - nieve * 0.7));
  for (let e = 0; e < 3; e++) color[k * 3 + e] = Math.min(255, Math.max(0, Math.round(c[e] * mezcla(luz, 1, nieve * 0.75))));
}

// 5. Alturas para la malla, en 16 bits
const alturas = new Uint16Array(MALLA * MALLA);
for (let j = 0; j < MALLA; j++) for (let i = 0; i < MALLA; i++) alturas[j * MALLA + i] = Math.round(Math.min(1, Math.max(0, (leer(cerca, FINO, (i / (MALLA - 1)) * 2 - 1, (j / (MALLA - 1)) * 2 - 1) * 0.35 + leer(h, N, (i / (MALLA - 1)) * 2 - 1, (j / (MALLA - 1)) * 2 - 1) * 0.65) / 1.2 + 0.05)) * 65535);
await mkdir(salida, { recursive: true });
const crudo = { raw: { width: FINO, height: FINO, channels: 3 } };
const [a, b] = await Promise.all([sharp(color, crudo).webp({ quality: 86, effort: 6, smartSubsample: true }).toFile(join(salida, 'color.webp')), sharp(normal, crudo).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(join(salida, 'normal.webp'))]);
await writeFile(join(salida, 'alturas.bin'), Buffer.from(alturas.buffer));
console.log(`Fuji: color ${a.size >> 10} KB, normales ${b.size >> 10} KB, alturas ${alturas.byteLength >> 10} KB`);
