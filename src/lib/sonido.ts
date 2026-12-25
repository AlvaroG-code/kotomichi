/**
 * Sonidos de la web, hechos con el propio navegador: no hay archivos que descargar.
 * Solo suenan como respuesta a algo que hace la persona, nunca con lo que se mueve solo.
 */
const CLAVE = 'kotomichi:sonido';
let ctx: AudioContext | undefined, salida: GainNode, ruidoBase: AudioBuffer;

export const activo = () => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; } };
export function activar(si: boolean) {
  try { localStorage.setItem(CLAVE, si ? 'si' : 'no'); } catch { /* sin almacenamiento: vale para esta visita */ }
  document.dispatchEvent(new CustomEvent('kotomichi:sonido', { detail: si }));
}

function preparar() {
  if (!ctx) {
    ctx = new AudioContext();
    salida = ctx.createGain(); salida.gain.value = 0.5;
    salida.connect(ctx.destination);
    ruidoBase = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruidoBase.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const cuerdas = new Map<number, AudioBuffer>();
/** Cuerda pulsada, parecida a un koto (Karplus-Strong). */
function cuerda(f: number, en = 0, v = 0.5) {
  const c = ctx!; let b = cuerdas.get(f);
  if (!b) {
    b = c.createBuffer(1, Math.round(c.sampleRate * 1.3), c.sampleRate);
    const d = b.getChannelData(0), n = Math.round(c.sampleRate / f); let antes = 0;
    for (let i = 0; i < n; i++) { antes = antes * 0.45 + (Math.random() * 2 - 1) * 0.55; d[i] = antes; }
    for (let i = n; i < d.length; i++) d[i] = 0.997 * (0.52 * d[i - n] + 0.48 * d[i - n + (i > n ? -1 : 0)]);
    // Todas las cuerdas salen con el mismo volumen
    let pico = 0; for (const x of d) pico = Math.max(pico, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] /= pico;
    const fin = c.sampleRate * 0.2; for (let i = 0; i < fin; i++) d[d.length - 1 - i] *= i / fin;
    cuerdas.set(f, b);
  }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v;
  s.connect(g).connect(salida); s.start(c.currentTime + en);
}
function tono(f: number, hasta: number, dura: number, v: number, en = 0) {
  const c = ctx!, t = c.currentTime + en, o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(f, t); if (hasta !== f) o.frequency.exponentialRampToValueAtTime(hasta, t + dura * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(salida); o.start(t); o.stop(t + dura + 0.02);
}
/** Soplo de ruido filtrado: papel, pincel o madera que se desliza. */
function soplo(desde: number, hasta: number, dura: number, v: number, q = 0.8, en = 0) {
  const c = ctx!, t = c.currentTime + en, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = ruidoBase; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(desde, t); f.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dura * 0.35); g.gain.linearRampToValueAtTime(0, t + dura);
  s.connect(f).connect(g).connect(salida); s.start(t, Math.random() * 0.5, dura + 0.05);
}
const campana = (f: number, v: number, en = 0) => { tono(f, f, 1.5, v, en); tono(f * 2.76, f * 2.76, 0.8, v * 0.35, en); tono(f * 5.4, f * 5.4, 0.35, v * 0.15, en); };

/** Cinco notas que suenan bien en cualquier orden, una por vocal. */
const ESCALA = [392, 440, 523.25, 587.33, 659.25];
const SONIDOS = {
  /** Una nota de cuerda. `n` elige cuál. */
  nota: (n = 2) => cuerda(ESCALA[n % 5], 0, 0.36),
  papel: () => soplo(1500, 4200, 0.17, 0.32),
  pincel: () => soplo(1300, 600, 0.34, 0.24, 1.4),
  sello: () => { tono(170, 62, 0.16, 0.75); soplo(900, 300, 0.07, 0.5); },
  despegar: () => soplo(700, 1900, 0.09, 0.22),
  puerta: () => { soplo(420, 620, 0.22, 0.4, 1.1); tono(520, 300, 0.06, 0.22, 0.2); },
  logro: () => { ESCALA.forEach((f, i) => cuerda(f, i * 0.085, 0.3)); cuerda(784, 0.45, 0.34); campana(1568, 0.08, 0.47); },
  bajar: () => { cuerda(ESCALA[1], 0, 0.26); cuerda(ESCALA[0], 0.1, 0.26); },
};
export function sonar(cual: keyof typeof SONIDOS, n?: number) {
  if (!activo()) return;
  try { preparar(); SONIDOS[cual](n); } catch { /* sin audio, la web funciona igual */ }
}
