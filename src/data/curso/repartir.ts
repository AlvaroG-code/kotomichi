/** Convierte los temas en lecciones cortas: numera, añade el repaso de lo nuevo y calcula lo que duran. */
import { golpes } from '../../lib/japones';
import { KANA, kanaDe } from './kana';
import { cortoDe, palabraDe } from './palabras';
import type { Ejercicio, Leccion, Parte, Tema } from './tipos';

/** Lo que dura un plano del vídeo, en milésimas. Hasta que haya voz, es lo que se tarda en leer el subtítulo. */
export const duraPlano = (letras: number, conFrase: boolean) => Math.max(3200, letras * 62 + (conFrase ? 900 : 0));

/** Una pregunta por kana. Las otras opciones son de la misma lección y, si faltan, de la lista general. */
function leer(kana: string[]): Ejercicio[] {
  return kana.map((h, i): Ejercicio => {
    const k = kanaDe(h)!, giro = kana.map((_, j) => kanaDe(kana[(i + j + 1) % kana.length])!);
    const otros = [...giro, ...KANA].filter((o, j, t) => o.lee !== k.lee && t.findIndex((x) => x.lee === o.lee) === j).slice(0, 2);
    return i % 2 ? { t: 'elegir', pide: `¿Cuál es «${k.lee}»?`, opciones: [k, ...otros].map((x) => x.hira), porque: k.truco, mide: [h] } : { t: 'elegir', pide: '¿Cómo se lee?', ja: h, opciones: [k, ...otros].map((x) => x.lee), porque: k.truco, mide: [h] };
  });
}
/** Dos palabras hechas con los kana nuevos: una se lee y se entiende, y otra se busca desde el español. */
function entender(palabras: string[]): Ejercicio[] {
  const d = palabras.map((p) => palabraDe(p)!), otras = (i: number) => [d[i], ...d.filter((_, j) => j !== i).slice(0, 2)];
  if (d.length < 3) return [];
  return [{ t: 'elegir', pide: '¿Qué significa?', ja: d[0].ja, opciones: otras(0).map((x) => x.es), porque: `Se lee entera con los kana que ya sabes: ${d[0].ja} es «${d[0].es}».`, mide: [d[0].ja] },
    { t: 'elegir', pide: `¿Cómo se dice «${cortoDe(d.at(-1)!.ja)}»?`, opciones: otras(d.length - 1).map((x) => x.ja), porque: `${d.at(-1)!.ja} es «${d.at(-1)!.es}».`, mide: [d.at(-1)!.ja] }];
}
const may = (t: string) => t[0].toUpperCase() + t.slice(1);
const golpesDe = (ja: string) => golpes(ja).map((g) => g.t);
const armable = (ja: string) => /^[ぁ-ん]+$/.test(ja) && golpesDe(ja).length > 1 && golpesDe(ja).length < 8;
/** Formar la palabra con fichas de kana. Sobran dos, sacadas de otras palabras. は, へ y を se leen distinto sueltas y no sirven. */
function armar(ja: string, otras: string[]): Ejercicio {
  const suyos = golpesDe(ja), sobran = [...new Set(otras.filter((x) => /^[ぁ-ん]+$/.test(x)).flatMap(golpesDe))].filter((g) => !suyos.includes(g) && !/^[はへを]$/.test(g)).slice(0, Math.max(2, 5 - suyos.length));
  return { t: 'armar', es: may(cortoDe(ja)), ja, sobran, porque: `${ja} es «${palabraDe(ja)!.es}».`, mide: [ja] };
}
// Se parecen tanto que las dos podrían valer: nunca salen juntas en una pregunta de repaso
export const PARECIDAS = [['すみません', 'ごめんなさい'], ['ありがとう', 'ありがとうございます', 'どうも'], ['はじめまして', 'よろしく'], ['おはよう', 'おはようございます'], ['いいえ', 'ちがいます'], ['またね', 'さようなら'], ['かれ', 'ともだち'], ['がくせい', 'だいがくせい', 'こうこうせい'], ['はい', 'そう']];
function distintas(ja: string, vistas: string[]): string[] {
  const p = palabraDe(ja)!, vale = vistas.filter((v) => v !== ja && !PARECIDAS.some((g) => g.includes(v) && g.includes(ja)));
  return [...vale.filter((v) => palabraDe(v)!.clase === p.clase), ...vale.filter((v) => palabraDe(v)!.clase !== p.clase)].slice(0, 2);
}
// Sueltas no dicen nada, así que no se repasan solas
const SUELTAS = new Set(['そう']);
/** Vuelve a preguntar palabras de antes: primero las que menos veces han salido, y entre ellas las más recientes. */
function deAntes(n: number, previas: Parte[], ahora: Set<string>, veces: Map<string, number>, cuantas: number): Ejercicio[] {
  const elegidas: string[] = [], sale = (x: string) => veces.get(x) ?? 0;
  // Un hueco es para la lección anterior, y el resto para lo que lleve más tiempo sin salir
  const coger = (de: Parte[], tope: number) => { for (const x of de.flatMap((p) => p.palabras ?? []).filter((y) => !ahora.has(y) && !SUELTAS.has(y)).sort((a, b) => sale(a) - sale(b))) if (elegidas.length < tope && !elegidas.includes(x)) elegidas.push(x); };
  coger(previas.slice(-1), 1); coger(previas, cuantas);
  const vistas = previas.flatMap((p) => p.palabras ?? []).reverse(), kana = new Set(previas.flatMap((p) => p.kana ?? []));
  return elegidas.map((ja, i): Ejercicio => {
    // Las opciones giran, para que no salgan siempre las mismas
    const p = palabraDe(ja)!, gira = vistas.slice((n * 3 + i * 5) % vistas.length), otras = distintas(ja, [...new Set([...gira, ...vistas])]), porque = `${ja} es «${p.es}». La viste en una lección anterior.`, forma = (n + i) % 3;
    if (forma === 2 && armable(ja)) return [...ja].every((k) => kana.has(k)) ? { t: 'escribir', es: may(cortoDe(ja)), ja, porque, mide: [ja], antes: true } : { ...armar(ja, otras.concat(vistas)), porque, antes: true };
    if (forma === 1) return { t: 'elegir', pide: '¿Qué significa?', ja, opciones: [ja, ...otras].map((x) => palabraDe(x)!.es), porque, mide: [ja], antes: true };
    return { t: 'elegir', pide: `¿Cómo se dice «${cortoDe(ja)}»?`, opciones: [ja, ...otras], porque, mide: [ja], antes: true };
  });
}
/** Unir cinco kana de otros días. */
function kanaDeAntes(previas: Parte[]): Ejercicio[] {
  const k = previas.flatMap((p) => p.kana ?? []); if (k.length < 5) return [];
  const paso = Math.max(1, Math.floor(k.length / 5)), cinco = Array.from({ length: 5 }, (_, i) => k[k.length - 1 - i * paso]);
  return [{ t: 'parejas', pide: 'Une los kana de otros días', pares: cinco.map((x) => [x, kanaDe(x)!.lee]), porque: 'Verlos otro día es lo que los fija.', mide: cinco, antes: true }];
}
/** La práctica entera: reconocer lo nuevo, producirlo, repasar lo de antes y, al final, los retos. Lo escrito a mano no se repite. */
function practicaDe(p: Parte, previas: Parte[], veces: Map<string, number>): Ejercicio[] {
  const suyas = p.practica, palabras = p.palabras ?? [], parejas = suyas.some((e) => e.t === 'parejas' && !p.kana), sueltos = new Set(suyas.flatMap((e) => (e.t === 'elegir' && e.ja ? [e.ja] : []))), reto = p.reto ?? [], regla = p.gramatica ? [p.gramatica.pregunta] : [];
  const une: Ejercicio[] = !parejas && palabras.length > 2 ? [{ t: 'parejas', pide: 'Une cada palabra con lo que significa', pares: palabras.map((x) => [x, palabraDe(x)?.es ?? '']), porque: 'Son las palabras nuevas de esta lección.', mide: palabras }] : [];
  const solos = [...suyas.filter((e) => e.t === 'parejas'), ...leer((p.kana ?? []).filter((k) => !sueltos.has(k))).slice(0, 4)];
  const escritas = new Set([...suyas, ...reto].flatMap((e) => (e.t === 'escribir' ? [e.ja] : []))), otras = [...palabras, ...previas.flatMap((x) => x.palabras ?? []).reverse()];
  const forma = palabras.filter((x) => armable(x) && !escritas.has(x)), un = (e: Ejercicio) => e.t === 'elegir' && !!p.kana && [...(e.ja ?? '')].length === 1, resto = suyas.filter((e) => e.t !== 'parejas' && !un(e));
  solos.push(...suyas.filter(un));
  const antes = deAntes(previas.length, previas, new Set([...palabras, ...[...suyas, ...regla, ...reto].flatMap((e) => e.mide ?? [])]), veces, palabras.length ? 3 : 4);
  // En las de kana, primero los sonidos y después las palabras que ya se pueden leer con ellos: entenderlas, formarlas y escribir una
  if (p.kana) return [...solos, ...une, ...entender(palabras), ...forma.slice(1, 3).map((x) => armar(x, otras)), ...(forma[0] ? [{ t: 'escribir', es: may(cortoDe(forma[0])), ja: forma[0], porque: `${forma[0]} es «${palabraDe(forma[0])!.es}».`, mide: [forma[0]] } as Ejercicio] : []), ...resto, ...kanaDeAntes(previas), ...antes, ...reto];
  return [...une, ...solos, ...regla, ...resto, ...forma.slice(0, 2).map((x) => armar(x, otras)), ...antes, ...reto];
}
const CUESTA = { elegir: 10, completar: 12, ordenar: 16, escribir: 16, armar: 12, oir: 10 };
const cuesta = (e: Ejercicio) => (e.t === 'parejas' ? e.pares.length * 5 : e.t === 'charla' ? 6 + e.turnos.length * 14 : CUESTA[e.t]);
/** Segundos que se tarda sin prisa. Es una estimación: se ajustará con personas de verdad. */
function segundos(l: Omit<Leccion, 'segundos' | 'minutos'>) {
  return Math.round((l.escena ? 6 + l.escena.lineas.length * 5 : 0) + l.kana.length * 22 + (l.palabras.length + (l.fichas?.lista.length ?? 0)) * 7
    + (l.video?.planos.reduce((a, p) => a + duraPlano(p.voz.length, !!p.ja) / 1000, 0) ?? 0) + (l.ejemplos?.length ?? 0) * 6 + (l.gramatica ? 45 : 0) + (l.compara ? 20 : 0) + (l.errores?.length ?? 0) * 10
    + (l.oido ? 15 + l.oido.palabras.length * 6 : 0) + l.practica.reduce((a, e) => a + cuesta(e), 0) + (l.hablar ? 20 + l.hablar.modelo.length * 5 : 0) + (l.cultura ? 15 : 0) + 5);
}
export function repartir(seccion: number, temas: Tema[]): Leccion[] {
  let n = 0;
  const previas: Parte[] = [], veces = new Map<string, number>();
  return temas.flatMap((t) => t.partes.map((p) => {
    const escena = p.escena === undefined ? undefined : t.escenas[p.escena];
    const l = { id: `${seccion}.${++n}`, tema: t.id, titulo: p.titulo, nombre: p.nombre, logro: p.logro ?? t.logro, dibujo: p.dibujo, momento: (escena ?? t.escenas[0]).momento, escena, kana: p.kana ?? [], palabras: p.palabras ?? [], practica: practicaDe(p, previas, veces), gramatica: p.gramatica, ...Object.fromEntries((p.con ?? []).map((c) => [c, t[c]])) } as Omit<Leccion, 'segundos' | 'minutos'>;
    const s = segundos(l); previas.push(p); for (const e of l.practica) for (const m of e.mide ?? []) if (!l.palabras.includes(m)) veces.set(m, (veces.get(m) ?? 0) + 1);
    return { ...l, segundos: s, minutos: Math.max(1, Math.round(s / 60)) };
  }));
}
type DeExtra = Pick<Leccion, 'titulo' | 'nombre' | 'logro' | 'dibujo' | 'momento' | 'practica' | 'fichas' | 'compara' | 'hablar' | 'cultura'>;
/** Los Extra se guardan desde el 91, para no chocar nunca con las lecciones del camino. */
export function extra(seccion: number, n: number, tras: number, de: DeExtra): Leccion {
  const l = { ...de, id: `${seccion}.${90 + n}`, extra: n, tema: tras, kana: [], palabras: [] }, s = segundos(l);
  return { ...l, segundos: s, minutos: Math.max(1, Math.round(s / 60)) };
}
export const nombreDe = (l: Leccion) => (l.extra ? 'Extra' : l.id);
/** Como sale en la dirección: 1-3 o 1-extra-1. */
export const idDe = (l: Leccion) => (l.extra ? `${l.id.split('.')[0]}-extra-${l.extra}` : l.id.replace('.', '-'));
export const rutaDe = (l: Leccion) => `/app/leccion/${idDe(l)}/`;
