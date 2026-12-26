/** Partir el japonés en golpes de voz, leerlo en letras latinas y calcular la altura de la voz. Lo usan las lecciones y el validador. */
import { KANA } from '../data/curso/kana';

const BASE = new Map(KANA.map((k) => [k.hira, k.lee]));
const filas = (origen: string, sonidos: string) => [...origen].forEach((c, i) => BASE.set(c, sonidos.split(' ')[i]));
filas('がぎぐげご', 'ga gi gu ge go'); filas('ざじずぜぞ', 'za ji zu ze zo'); filas('だぢづでど', 'da ji zu de do'); filas('ばびぶべぼ', 'ba bi bu be bo'); filas('ぱぴぷぺぽ', 'pa pi pu pe po');
const PEQUE: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
/** Katakana a hiragana, para buscar siempre en la misma tabla. */
export const aHira = (t: string) => t.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const esKana = (c: string) => /[ぁ-ゖァ-ヶー]/.test(c);

export interface Golpe { t: string; ro: string; /** Kana que hay que saber para leerlo sin ayuda. */ sabe: string }
/** Los golpes de una pieza. `lee` corrige las que no suenan como se escriben: は como partícula es «wa». */
export function golpes(pieza: string): Golpe[] {
  const suena = pieza === 'は' ? { 0: 'wa' } : pieza === 'を' ? { 0: 'o' } : pieza === 'こんにちは' || pieza === 'こんばんは' ? { 4: 'wa' } : ({} as Record<number, string>);
  const letras = [...pieza], salida: Golpe[] = [];
  for (let i = 0; i < letras.length; i++) {
    const t = letras[i], h = aHira(t), sig = letras[i + 1];
    if (!esKana(t)) { salida.push({ t, ro: '', sabe: '' }); continue; }
    let ro = (suena as Record<number, string>)[i] ?? BASE.get(h) ?? '', todo = t;
    if (h === 'ー') ro = salida.at(-1)?.ro.at(-1) ?? '';
    else if (h === 'っ') ro = (BASE.get(aHira(sig ?? '')) ?? '')[0] ?? '';
    else if (sig && PEQUE[aHira(sig)]) { const v = PEQUE[aHira(sig)]; ro = /^(shi|chi|ji)$/.test(ro) ? ro.slice(0, -1) + v : `${ro.slice(0, -1)}y${v}`; todo += sig; i++; }
    salida.push({ t: todo, ro, sabe: todo });
  }
  return salida;
}

/** «わたし-は サラ-です。» → grupos separados por espacios, y dentro sus piezas. La puntuación va aparte. */
export const grupos = (ja: string) => ja.split(' ').filter(Boolean).map((g) => g.split('-').flatMap((p) => p.split(/([。、？！「」…]+)/)).filter(Boolean));
export const piezas = (ja: string) => grupos(ja).flat().filter((p) => !/^[。、？！「」…]+$/.test(p));
/** Como se ve escrito, sin las marcas de separación. */
export const limpio = (ja: string) => ja.replaceAll('-', '');

/** Qué golpes van altos, según la mora tras la que baja la voz. `despues` es la partícula que siga. */
export function altura(ja: string, acento: number) {
  const moras = golpes(ja).map((g) => g.t);
  return { moras, altas: moras.map((_, i) => (acento === 1 ? i === 0 : i > 0 && (acento === 0 || i < acento))), despues: acento === 0 };
}

const LARGA: [RegExp, string][] = [[/[āâ]/g, 'aa'], [/[īî]/g, 'ii'], [/[ūû]/g, 'uu'], [/[ēê]/g, 'ee'], [/[ōô]/g, 'ou']];
/** Lo que alguien escribe con letras latinas o con kana, preparado para comparar. */
export function normal(t: string) {
  let s = aHira(t.normalize('NFKC').toLowerCase()).replace(/[\s。、.,!¡?¿'’-]/g, '');
  for (const [r, v] of LARGA) s = s.replace(r, v);
  return s;
}
/** Vale en kana o en letras latinas, también con las otras formas habituales de escribirlas (si, ti, tu, hu, zi). */
export function acierta(escrito: string, ja: string) {
  const s = normal(escrito), kana = aHira(piezas(ja).join('')), ro = piezas(ja).flatMap(golpes).map((g) => g.ro).join('');
  const liso = (r: string) => r.replace(/sh(?=[auo])/g, 'sy').replace(/shi/g, 'si').replace(/ch(?=[auo])/g, 'ty').replace(/chi/g, 'ti').replace(/tsu/g, 'tu').replace(/fu/g, 'hu').replace(/jy?(?=[auo])/g, 'zy').replace(/ji/g, 'zi').replace(/nn(?![aeiouy])/g, 'n').replace(/oh(?=$|[^aeiou])/g, 'ou');
  return !!s && (s === kana || liso(s) === liso(ro));
}
