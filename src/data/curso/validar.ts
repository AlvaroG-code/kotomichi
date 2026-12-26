/** Rechaza un curso al que le falte algo, que repita, o que use palabras sin ver. Lo ejecutan las pruebas. */
import { golpes, piezas } from '../../lib/japones';
import { kanaDe } from './kana';
import { PALABRAS, PIEZAS, palabraDe } from './palabras';
import { repartir } from './repartir';
import type { Frase, Leccion, Tema } from './tipos';
export { NOMBRES } from './tipos';


/** El contenido de cada tema tiene que salir entero, y una sola vez, en sus lecciones. */
function repartido(t: Tema): string[] {
  const mal: string[] = [], falla = (x: string) => mal.push(`tema ${t.id}: ${x}`), salen = t.partes.flatMap((p) => p.con ?? []);
  for (const c of ['video', 'ejemplos', 'compara', 'errores', 'oido', 'hablar', 'cultura'] as const) { const n = salen.filter((x) => x === c).length; if (n !== 1) falla(`«${c}» sale ${n} veces`); }
  t.escenas.forEach((_, i) => { const n = t.partes.filter((p) => p.escena === i).length; if (n !== 1) falla(`la escena ${i + 1} sale ${n} veces`); });
  const suyas = t.partes.flatMap((p) => p.palabras ?? []);
  for (const p of PALABRAS.filter((x) => x.tema === t.id)) { const n = suyas.filter((x) => x === p.ja).length; if (n !== 1) falla(`${p.ja} se enseña ${n} veces`); }
  for (const p of suyas) if (palabraDe(p)?.tema !== t.id) falla(`${p} no es de este tema`);
  if (!t.partes.some((p) => p.gramatica)) falla('no explica gramática');
  if (!t.partes.at(-1)!.reto?.some((e) => e.t === 'charla')) falla('no acaba con una conversación');
  if (!t.fuentes.length) falla('falta la fuente');
  return mal;
}
function mirarLeccion(l: Leccion, vistas: Set<string>, libre = false, kana?: Set<string>): string[] {
  const mal: string[] = [], falla = (t: string) => mal.push(`${l.id}: ${t}`);
  const vista = (p: string) => libre || vistas.has(p) || (PIEZAS[p] ?? 99) <= l.tema;
  const mirar = (ja: string, donde: string) => {
    for (const p of piezas(ja)) if (p !== '＿' && !vista(p)) falla(`${donde}: «${p}» aún no se ha visto`);
    for (const g of piezas(ja).flatMap(golpes)) if (g.t !== '＿' && !g.ro) falla(`${donde}: no sé leer «${g.t}»`);
  };
  const frase = (f: Frase, donde: string) => { mirar(f.ja, donde); if (!f.es.trim()) falla(`${donde}: falta la traducción de ${f.ja}`); };

  // Las palabras de una lección de kana se leen solo con los kana ya vistos
  if (l.kana.length && kana) for (const p of l.palabras) for (const k of p.replace(/[ーっ]/g, '')) if (!kana.has(k)) falla(`${p} lleva ${k}, que aún no se ha enseñado`);
  for (const [k, v] of Object.entries({ titulo: l.titulo, nombre: l.nombre, logro: l.logro, cuenta: l.escena?.cuenta, compara: l.compara?.texto, oido: l.oido?.texto, cultura: l.cultura?.texto, hablar: l.hablar?.pide })) if (v?.trim() === '') falla(`falta ${k}`);
  for (const f of l.fichas?.lista ?? []) frase(f, 'fichas');
  l.escena?.lineas.forEach((f) => frase(f, 'escena'));
  l.ejemplos?.forEach((f) => frase(f, 'ejemplos'));
  l.hablar?.modelo.forEach((f) => frase(f, 'hablar'));
  if (l.gramatica) {
    const g = l.gramatica; frase(g, 'gramática'); g.ejemplos.forEach((f) => frase(f, 'gramática')); mirar(g.ojo.bien, 'gramática');
    // La frase desmontada tiene que ser la misma frase, pieza a pieza
    if (g.piezas.map((p) => p.ja).join() !== piezas(g.ja).join()) falla(`gramática: las piezas no forman ${g.ja}`);
    if (!g.explica.length || g.ejemplos.length !== 2 || !g.ojo.porque.trim()) falla('gramática incompleta');
  }
  if (l.compara) mirar(l.compara.ja, 'compara');
  l.errores?.forEach((e) => { mirar(e.bien, 'errores'); if (!e.porque.trim()) falla('un error sin explicar'); });
  for (const k of l.kana) if (!kanaDe(k)) falla(`kana raro: ${k}`);
  for (const p of l.oido?.palabras ?? []) { mirar(p, 'oído'); if (typeof palabraDe(p)?.acento !== 'number') falla(`oído: ${p} no tiene acento`); }
  for (const p of l.video?.planos ?? []) {
    if (!p.voz.trim()) falla('un plano sin voz');
    if (p.ja) { mirar(p.ja, 'vídeo'); if (!p.es) falla(`vídeo: falta la traducción de ${p.ja}`); }
    if (p.marca && !piezas(p.ja ?? '').includes(p.marca)) falla(`vídeo: «${p.marca}» no está en ${p.ja}`);
  }
  // Para el camino se pide más que para un Extra: practicar de verdad y repasar lo de antes
  const cuenta = l.practica.filter((e) => e.t !== 'oir');
  if (cuenta.length < (libre ? 5 : 8)) falla(`tiene solo ${cuenta.length} ejercicios`);
  if (!libre && cuenta.filter((e) => e.t !== 'elegir' && e.t !== 'parejas').length < 3) falla('casi todo es elegir');
  if (!libre && Number(l.id.split('.')[1]) > 2 && cuenta.filter((e) => e.antes).length < 2) falla('no repasa lo anterior');
  const huellas = cuenta.map((e) => `${e.t} ${'pide' in e ? e.pide : e.es} ${'ja' in e ? e.ja : ''}`);
  if (new Set(huellas).size !== huellas.length) falla('un ejercicio repetido');
  const mirarOpciones = (op: string[]) => {
    if (op.length < 3 || new Set(op).size !== op.length) falla(`opciones repetidas o pocas: ${op.join(' / ')}`);
    for (const o of op) if (/^[ぁ-んァ-ヶー、。？ \-]{2,}$/.test(o)) mirar(o, 'opciones');
  };
  for (const e of l.practica) {
    if (!e.porque.trim()) falla('un ejercicio sin explicación');
    if (!/[.»?!]$/.test(e.porque)) falla(`explicación sin acabar: ${e.porque}`);
    if ('ja' in e && e.ja && !/[一-龠]/.test(e.ja) && e.ja.length > 1) mirar(e.ja, 'práctica');
    if ('opciones' in e) mirarOpciones(e.opciones);
    if (e.t === 'armar' && (e.sobran.length < 2 || e.sobran.some((s) => golpes(e.ja).some((g) => g.t === s)))) falla(`fichas de más mal puestas en ${e.ja}`);
    if (e.t === 'charla') for (const x of e.turnos) {
      mirarOpciones(x.opciones); if (!x.pista.trim() || !(x.ja || x.pasa)) falla('un turno sin pista o sin situación');
      if (x.ja) { mirar(x.ja, 'conversación'); if (!x.es) falla(`conversación: falta la traducción de ${x.ja}`); }
    }
    if (e.t === 'completar') { if (e.ja.split('＿').length !== 2) falla(`hueco mal puesto: ${e.ja}`); mirar(e.ja.replace('＿', e.opciones[0]), 'práctica'); }
    if (e.t === 'parejas') for (const lado of [0, 1]) if (new Set(e.pares.map((p) => p[lado])).size !== e.pares.length) falla('parejas repetidas');
    for (const m of e.mide ?? []) if (!vista(m) && !kanaDe(m)) falla(`mide algo que no se ha visto: ${m}`);
  }
  // Todo lo nuevo se practica en su propia lección
  const medido = new Set(l.practica.filter((e) => e.t !== 'oir').flatMap((e) => e.mide ?? []));
  for (const x of [...l.kana, ...l.palabras]) if (!medido.has(x)) falla(`no se practica ${x}`);
  return mal;
}
export function validar(seccion: number, temas: Tema[]): string[] {
  const vistas = new Set<string>(), kana = new Set<string>();
  return [...temas.flatMap(repartido), ...repartir(seccion, temas).flatMap((l) => { l.palabras.forEach((p) => vistas.add(p)); l.kana.forEach((k) => kana.add(k)); return mirarLeccion(l, vistas, false, kana); })];
}
/** Los Extra pueden enseñar cosas de fuera del curso, pero se leen igual de bien y duran lo mismo. */
export const validarExtras = (extras: Leccion[]) => extras.flatMap((l) => mirarLeccion(l, new Set(), true));
