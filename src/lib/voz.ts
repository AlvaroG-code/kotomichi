/** Las voces japonesas: qué archivo toca, quién lo dice y cómo suena. Los archivos se crean con `npm run voces`. */
import { KANA } from '../data/curso/kana';
import type { Ejercicio, Quien } from '../data/curso/tipos';
import { golpes, piezas } from './japones';
import { activo } from './sonido';

/** El nombre del archivo sale de cómo se lee la frase. Las pausas y la pregunta cambian la entonación, así que también cuentan. */
export function archivoVoz(quien: Quien, ja: string) {
  const lee = ja.trim().replace(/。$/, '').split(/([、。？])/).filter((x) => x.trim()).map((x) => (x === '、' ? '_' : x === '。' ? '__' : x === '？' ? '_q' : piezas(x.trim()).map((p) => golpes(p).map((g) => g.ro).join('')).join('-'))).join('');
  return `/voz/${quien}/${lee}.mp3`;
}
/** Las palabras sueltas están en dos voces, para no acostumbrarse a una sola. */
export const VOCES_PALABRA: Quien[] = ['yui', 'ken'];
const SUELTA = /^[ぁ-んァ-ヶー]+$/;
const NOMBRE: [RegExp, Quien][] = [[/サラ-です/, 'sara'], [/ケン-です/, 'ken'], [/ユイ-です/, 'yui'], [/ルイス-です/, 'luis'], [/もり-です/, 'mori']];
const LLAMA: Partial<Record<Quien, string>> = { sara: 'サラ-さん', ken: 'ケン-さん', yui: 'ユイ-さん', luis: 'ルイス-さん' };
/** Quién dice una frase suelta: quien se presenta en ella, quien encaja con «soy española» o, si da igual, uno que no se nombre a sí mismo. */
export function quienDice(ja: string, es = ''): Quien {
  const seLlama = NOMBRE.find(([r]) => r.test(ja)); if (seLlama) return seLlama[1];
  if (SUELTA.test(ja)) return VOCES_PALABRA[0];
  if (/\b[Ss]oy española/.test(es)) return 'sara';
  if (/\b[Ss]oy (profesora|mexicana|colombiana|peruana|japonesa|universitaria|médica)/.test(es)) return 'yui';
  if (/\b[Ss]oy japonés/.test(es)) return 'ken';
  if (/\b[Ss]oy (español|mexicano|colombiano|peruano|profesor|médico)\b/.test(es)) return 'luis';
  const pueden = (['yui', 'ken', 'sara', 'luis'] as Quien[]).filter((q) => !ja.includes(LLAMA[q]!));
  return pueden[[...ja].reduce((a, c) => a + c.codePointAt(0)!, 0) % pueden.length];
}
/** Quien contesta por ti en una conversación. */
export const quienContesta = (ja: string, con: Quien): Quien => NOMBRE.find(([r]) => r.test(ja))?.[1] ?? (con === 'sara' ? 'luis' : 'sara');
/** Un kana suelto suena por su nombre: は es «ha», aunque como partícula sea «wa». */
export const archivoKana = (kana: string) => { const k = KANA.find((x) => x.hira === kana || x.kata === kana); return k && `/voz/yui/kana-${k.lee}.mp3`; };
/** El audio de un texto cualquiera de un ejercicio, si está en japonés y sin kanji. */
export function vozTexto(ja: string, es?: string) {
  if ([...ja].length === 1) return archivoKana(ja);
  return /^[ぁ-んァ-ヶー。、？ -]+$/.test(ja) ? archivoVoz(quienDice(ja, es), ja) : undefined;
}
/** Lo que se oye al resolver un ejercicio: la respuesta buena, entera. */
export function vozEjercicio(e: Ejercicio) {
  if (e.t === 'completar') return vozTexto(e.ja.replace('＿', e.opciones[0]), e.es);
  if (e.t === 'elegir') return vozTexto(e.ja ?? e.opciones[0]);
  if (e.t === 'parejas' || e.t === 'charla') return undefined;
  if (e.t === 'oir' && e.quien) return archivoVoz(e.quien, e.ja);
  return vozTexto(e.ja, 'es' in e ? e.es : undefined);
}

// Un solo reproductor: los móviles dejan sonar sin tocar solo al que ya ha sonado antes con un toque
let son: HTMLAudioElement | undefined, turno = 0, cortar: (() => void) | undefined;
export function callar() { turno++; cortar?.(); son?.pause(); }
interface Como { ritmo?: number; empieza?: (segundos: number) => void }
/** Dice una frase y espera a que acabe. Devuelve `false` si no ha sonado o la ha cortado otra. */
export function decir(archivo: string, { ritmo = 1, empieza }: Como = {}): Promise<boolean> {
  callar(); const mio = turno; son ??= new Audio(); const a = son;
  a.src = archivo; a.playbackRate = ritmo; a.defaultPlaybackRate = ritmo;
  return new Promise((bien) => {
    const quitar = new AbortController(), fin = (si: boolean) => { quitar.abort(); bien(si && mio === turno); }, o = { signal: quitar.signal };
    cortar = () => fin(false);
    a.addEventListener('playing', () => empieza?.((a.duration || 1) / ritmo), { ...o, once: true });
    a.addEventListener('ended', () => fin(true), o); a.addEventListener('pause', () => { if (a.paused && !a.ended) fin(false); }, o); a.addEventListener('error', () => fin(false), o);
    a.play().catch(() => fin(false));
  });
}
/** Un WAV de una décima en silencio. */
function silencio() {
  const v = new DataView(new ArrayBuffer(844)), letras = (d: number, s: string) => [...s].forEach((c, i) => v.setUint8(d + i, c.charCodeAt(0)));
  letras(0, 'RIFF'); v.setUint32(4, 836, true); letras(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); letras(36, 'data'); v.setUint32(40, 800, true);
  for (let i = 44; i < 844; i++) v.setUint8(i, 128);
  return URL.createObjectURL(new Blob([v], { type: 'audio/wav' }));
}
// iPhone solo deja sonar con retardo al reproductor que ya ha sonado dentro de un toque: se estrena en el primero, sin que se oiga nada
if (typeof document !== 'undefined') document.addEventListener('click', () => { son ??= new Audio(); if (!son.paused) return; son.src = silencio(); son.play().catch(() => {}); }, { once: true, capture: true });
/** Lo que suena solo, sin que nadie pulse su botón, respeta el interruptor de sonido. */
export const decirSolo = (archivo: string, como?: Como) => (activo() ? decir(archivo, como) : Promise.resolve(false));
