/** El repaso del día: qué toca, en qué orden y cómo se pregunta cada cosa. */
import { KANA, kanaDe, type Kana } from '../data/curso/kana';
import { cortoDe, PALABRAS, palabraDe, type Palabra } from '../data/curso/palabras';
import { PARECIDAS } from '../data/curso/repartir';
import type { Ejercicio } from '../data/curso/tipos';
import type { Repaso } from './invitado';
import { golpes } from './japones';
import { distancia, recuerda, type Modo } from './memoria';
import { VOCES_PALABRA } from './voz';

/** Cuántas tarjetas como mucho de una vez. Si hay más, se ofrecen otra vez al acabar. */
export const TANDA = 15;
/** Minutos, a unos 16 segundos por tarjeta. Es una estimación. */
export const minutosDe = (n: number) => Math.max(1, Math.round((n * 16) / 60));

const barajar = <T>(l: readonly T[], azar: () => number): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const deKata = (c: string) => KANA.some((k) => k.kata === c);
/** Un kana del silabario o una palabra del curso. Las partículas y las terminaciones que miden las lecciones no se repasan sueltas. */
export const conocido = (r: Repaso) => (r.tipo === 'kana' ? !!kanaDe(r.item) || deKata(r.item) : r.tipo === 'palabra' && !!palabraDe(r.item));
/** Lo que ya se ha respondido alguna vez. Lo demás todavía no tiene nada que olvidar. */
export const empezado = (r: Repaso) => conocido(r) && (r.estado > 0 || r.fallos > 0);

/** Lo que toca hoy, primero lo que está más cerca de olvidarse. Lo que no tiene fecha es de antes de que hubiera repaso. */
export function tocan(items: Repaso[], hoy: string): Repaso[] {
  const queda = (r: Repaso) => recuerda(r.memoria, r.ultimo ? distancia(r.ultimo, hoy) : 0);
  return items.filter((r) => empezado(r) && (!r.proxima || r.proxima <= hoy)).sort((a, b) => queda(a) - queda(b));
}
/** Los cajones del repaso: hasta cuántos días faltan. */
export const CAJONES = [{ hasta: 0, nombre: 'Hoy' }, { hasta: 1, nombre: 'Mañana' }, { hasta: 3, nombre: 'En 2 o 3 días' }, { hasta: 7, nombre: 'Esta semana' }, { hasta: Infinity, nombre: 'Más adelante' }];
export const cajonDe = (r: Repaso, hoy: string) => { const d = r.proxima ? distancia(hoy, r.proxima) : 0; return CAJONES.findIndex((c) => d <= c.hasta); };

/** De qué forma se pregunta: lo que falte para subir de estado y, si no falta nada, se van turnando. */
export function modoDe(r: Repaso): Modo {
  // Lo que se falló la última vez vuelve por lo más fácil
  if (!r.estado || (r.fallado && r.fallado === r.ultimo)) return 'ja';
  if (!r.de_oido) return 'oido';
  if (r.dias_acierto > 1 && !r.del_espanol) return 'es';
  return (['ja', 'oido', 'es'] as const)[r.dias_acierto % 3];
}

// Los que más se confunden compiten entre sí: es lo que de verdad hay que distinguir
const SE_PARECEN = ['さきち', 'ぬめ', 'わねれ', 'はほま', 'るろ', 'いりこ', 'あお', 'たなに', 'つしく', 'ふうら', 'えん', 'シツ', 'ソンノ', 'クケタ', 'ウワフ', 'コユヨ', 'チテ', 'スヌ', 'アマ', 'ルレ', 'ナメ'];
function deKana(item: string, modo: Modo, azar: () => number): Ejercicio {
  const kata = deKata(item) && !kanaDe(item), cara = (k: Kana) => (kata ? k.kata : k.hira), k = KANA.find((x) => cara(x) === item)!;
  // を y お suenan igual: nunca compiten
  const vale = KANA.filter((o) => o.lee !== k.lee && !(k.lee === 'o' && o.hira === 'を')), casi = SE_PARECEN.find((g) => g.includes(item)) ?? '';
  const otros = [...barajar(vale.filter((o) => casi.includes(cara(o))), azar), ...barajar(vale.filter((o) => !casi.includes(cara(o))), azar)].filter((o, i, t) => t.findIndex((x) => x.lee === o.lee) === i).slice(0, 3);
  const comun = { porque: kata ? `${item} es «${k.lee}», igual que ${k.hira}.` : k.truco, mide: [item] };
  if (modo === 'oido') return { t: 'oir', ja: item, opciones: [k, ...otros].map(cara), ...comun };
  if (modo === 'es') return { t: 'elegir', pide: `¿Cuál es «${k.lee}»?`, opciones: [k, ...otros].map(cara), modo: 'es', ...comun };
  return { t: 'elegir', pide: '¿Cómo se lee?', ja: item, opciones: [k, ...otros].map((o) => o.lee), ...comun };
}

const parecidas = (a: string, b: string) => PARECIDAS.some((g) => g.includes(a) && g.includes(b)), may = (t: string) => t[0].toUpperCase() + t.slice(1);
/** Hay otra forma igual de buena de decirlo: escribirla de memoria sería una trampa. */
const dudosa = (ja: string) => ja === 'なん' || PARECIDAS.some((g) => g.includes(ja));
function dePalabra(p: Palabra, modo: Modo, saben: Set<string>, sabida: boolean, azar: () => number): Ejercicio {
  const comun = { porque: `${p.ja} es «${p.es}».${p.nota ? ` ${p.nota}` : ''}`, mide: [p.ja] };
  if (modo === 'es') {
    if (sabida && !dudosa(p.ja) && [...p.ja].every((c) => saben.has(c))) return { t: 'escribir', es: may(cortoDe(p.ja)), ja: p.ja, ...comun };
    const suyos = golpes(p.ja).map((g) => g.t), kata = /[ァ-ヶ]/.test(p.ja), sobran = barajar(KANA, azar).map((k) => (kata ? k.kata : k.hira)).filter((c) => !suyos.includes(c) && !/^[はへをヲヘ]$/.test(c)).slice(0, Math.max(2, 5 - suyos.length));
    return { t: 'armar', es: may(cortoDe(p.ja)), ja: p.ja, sobran, ...comun };
  }
  const vale = PALABRAS.filter((o) => o.ja !== p.ja && o.tema <= Math.max(2, p.tema) && !parecidas(o.ja, p.ja) && cortoDe(o.ja) !== cortoDe(p.ja));
  const otras = [...barajar(vale.filter((o) => o.clase === p.clase), azar), ...barajar(vale.filter((o) => o.clase !== p.clase), azar)].slice(0, 3), opciones = [p, ...otras].map((o) => cortoDe(o.ja));
  // Cada vez la dice una voz, para no acostumbrarse a una sola
  return modo === 'oido' ? { t: 'oir', ja: p.ja, quien: VOCES_PALABRA[Math.floor(azar() * VOCES_PALABRA.length)], opciones, ...comun } : { t: 'elegir', pide: '¿Qué significa?', ja: p.ja, opciones, ...comun };
}
/** Una pregunta por cada cosa que toca, mezcladas. */
export function tarjetas(lista: Repaso[], saben: Set<string>, azar: () => number = Math.random): Ejercicio[] {
  return barajar(lista, azar).map((r) => (r.tipo === 'kana' ? deKana(r.item, modoDe(r), azar) : dePalabra(palabraDe(r.item)!, modoDe(r), saben, r.estado > 1, azar)));
}
