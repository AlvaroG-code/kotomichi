/** Tablero para ver cómo se escribe un carácter y repasarlo con el dedo o el ratón. Trazos de KanjiVG. */
import { sonar } from './sonido';
export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animaciones === 'no';
const NS = 'http://www.w3.org/2000/svg';
type Punto = { x: number; y: number };

/** Reparte una línea en `n` puntos a la misma distancia. */
export function repartir(p: Punto[], n: number): Punto[] {
  const largos = p.slice(1).map((b, i) => Math.hypot(b.x - p[i].x, b.y - p[i].y)), total = largos.reduce((a, b) => a + b, 0);
  if (!total) return Array.from({ length: n }, () => p[0]);
  const salida: Punto[] = [];
  let i = 0, antes = 0;
  for (let k = 0; k < n; k++) {
    const d = (total * k) / (n - 1);
    while (i < largos.length - 1 && antes + largos[i] < d) antes += largos[i++];
    const f = largos[i] ? Math.min(1, (d - antes) / largos[i]) : 0;
    salida.push({ x: p[i].x + (p[i + 1].x - p[i].x) * f, y: p[i].y + (p[i + 1].y - p[i].y) * f });
  }
  return salida;
}
/** ¿Se parece lo dibujado al trazo? Mira por dónde pasa, dónde empieza y dónde acaba. El tablero mide 109. */
export function parecido(mio: Punto[], suyo: Punto[]): boolean {
  if (mio.length < 2) return false;
  const a = repartir(mio, 24), b = repartir(suyo, 24), d = (i: number) => Math.hypot(a[i].x - b[i].x, a[i].y - b[i].y);
  return a.reduce((s, _, i) => s + d(i), 0) / 24 < 15 && d(0) < 24 && d(23) < 26;
}

export function tablero(svg: SVGSVGElement, avisar: (que: { hecho: number; de: number; mal?: boolean }) => void) {
  let lineas: string[] = [], van = 0, turno = 0, mio: Punto[] = [], fallos = 0, trazando = false;
  const capa = (clase: string) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', clase); svg.append(g); return g; };
  svg.replaceChildren();
  const guia = capa('guia'), tinta = capa('tinta'), dedo = capa('dedo');
  const linea = (d: string, en: SVGGElement) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); en.append(p); return p; };
  const muestras = (d: string) => { const p = linea(d, guia), l = p.getTotalLength(), r = Array.from({ length: 24 }, (_, i) => p.getPointAtLength((l * i) / 23)); p.remove(); return r; };
  /** Marca con un punto dónde empieza el trazo que toca. */
  const pista = () => { guia.querySelector('circle')?.remove(); if (van >= lineas.length) return; const [p] = muestras(lineas[van]), c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', String(p.x)); c.setAttribute('cy', String(p.y)); c.setAttribute('r', '4.5'); guia.append(c); };
  const animar = async (p: SVGPathElement, clase = '') => {
    const l = p.getTotalLength(); if (clase) p.setAttribute('class', clase);
    if (quieto()) return;
    p.style.strokeDasharray = `${l} ${l + 9}`;
    await p.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: 220 + l * 6.5, easing: 'ease-in-out' }).finished.catch(() => {});
    p.style.strokeDasharray = '';
  };
  async function ver() {
    const mia = ++turno; van = 0; trazando = false;
    tinta.replaceChildren(); dedo.replaceChildren(); guia.querySelector('circle')?.remove();
    for (const d of lineas) { await animar(linea(d, tinta)); if (mia !== turno) return; if (!quieto()) await new Promise((r) => setTimeout(r, 110)); if (mia !== turno) return; }
    await new Promise((r) => setTimeout(r, quieto() ? 0 : 650));
    if (mia === turno && !quieto()) probar();
  }
  function probar() { turno++; van = fallos = 0; trazando = true; tinta.replaceChildren(); dedo.replaceChildren(); pista(); avisar({ hecho: 0, de: lineas.length }); }
  const donde = (e: PointerEvent): Punto => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 109, y: ((e.clientY - r.top) / r.height) * 109 }; };
  let rastro: SVGPathElement | undefined;
  svg.addEventListener('pointerdown', (e) => {
    if (!trazando) probar();
    if (van >= lineas.length) probar();
    e.preventDefault(); svg.setPointerCapture(e.pointerId); mio = [donde(e)]; rastro = linea('', dedo);
  });
  svg.addEventListener('pointermove', (e) => { if (!rastro) return; mio.push(donde(e)); rastro.setAttribute('d', `M${mio.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`); });
  const soltar = () => {
    if (!rastro) return;
    const suyo = rastro; rastro = undefined;
    if (parecido(mio, muestras(lineas[van]))) {
      suyo.remove(); linea(lineas[van], tinta).setAttribute('class', 'bien'); van++; fallos = 0; sonar('pincel'); pista(); avisar({ hecho: van, de: lineas.length });
    } else {
      suyo.setAttribute('class', 'mal'); setTimeout(() => suyo.remove(), 320); fallos++;
      avisar({ hecho: van, de: lineas.length, mal: true });
      // Al segundo fallo se enseña el trazo que toca
      if (fallos > 1) { const p = linea(lineas[van], dedo), quitar = () => p.remove(); void animar(p, 'muestra').then(() => setTimeout(quitar, quieto() ? 900 : 250)); }
    }
  };
  svg.addEventListener('pointerup', soltar); svg.addEventListener('pointercancel', () => { rastro?.remove(); rastro = undefined; });
  return {
    ver, probar,
    poner(nuevas: string[], animado = true) { turno++; lineas = nuevas; guia.replaceChildren(); tinta.replaceChildren(); dedo.replaceChildren(); for (const d of nuevas) linea(d, guia); if (animado) void ver(); else for (const d of nuevas) linea(d, tinta); },
    parar() { turno++; },
  };
}
