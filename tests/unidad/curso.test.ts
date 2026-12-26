import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import trazos from '../../src/data/trazos.json';
import { KANA } from '../../src/data/curso/kana';
import { PALABRAS } from '../../src/data/curso/palabras';
import { GRAMATICA1 } from '../../src/data/curso/gramatica1';
import { RETOS1 } from '../../src/data/curso/retos1';
import { SECCION1, TEMAS1 } from '../../src/data/curso/seccion1';
import { EXTRAS1 } from '../../src/data/curso/extras1';
import { validar, validarExtras } from '../../src/data/curso/validar';
import { acierta, altura, golpes, grupos } from '../../src/lib/japones';

const lee = (t: string) => golpes(t).map((g) => g.ro).join(' ');

describe('el curso', () => {
  it('no le falta nada, no repite, y no usa palabras ni kana sin ver', () => { expect(validar(1, TEMAS1)).toEqual([]); });
  it('el validador se queja de lo que está mal', () => {
    const [uno] = TEMAS1, rota = { ...uno, ejemplos: [{ ja: 'わたし-の ほん-です。', es: '' }], fuentes: [], partes: uno.partes.map((p, i) => (i === 2 ? { ...p, con: ['errores' as const, 'ejemplos' as const] } : p)) };
    const mal = validar(1, [rota]).join('\n');
    expect(mal).toMatch(/わたし.*aún no se ha visto[\s\S]*falta la traducción/);
    expect(mal).toContain('tema 1: falta la fuente'); expect(mal).toContain('«compara» sale 0 veces');
    const adelantada = { ...uno, partes: uno.partes.map((p, i) => (i === 1 ? { ...p, kana: ['あ', 'い', 'う'] } : p)) };
    expect(validar(1, [adelantada]).join('\n')).toContain('いえ lleva え, que aún no se ha enseñado');
  });
  it('los Extra están completos, son cortos y van repartidos', () => {
    expect(validarExtras(EXTRAS1)).toEqual([]);
    expect(new Set(EXTRAS1.map((l) => l.tema)).size).toBe(EXTRAS1.length);
  });
  it('tras los kana de cada lección vienen palabras que se leen con ellos', () => { for (const l of SECCION1) if (l.kana.length) expect(l.palabras.length, l.id).toBeGreaterThanOrEqual(4); });
  it('retos y gramática están todos puestos en alguna lección', () => {
    const titulos = new Set(TEMAS1.flatMap((t) => t.partes.map((p) => p.titulo)));
    expect([...Object.keys(RETOS1), ...Object.keys(GRAMATICA1)].filter((x) => !titulos.has(x))).toEqual([]);
    expect(new Set(Object.values(GRAMATICA1).map((g) => g.ancla)).size).toBe(Object.keys(GRAMATICA1).length);
  });
  it('casi todas las palabras vuelven a salir en otra lección, y ninguna acapara el repaso', () => {
    const veces = new Map<string, number>(); for (const l of SECCION1) for (const e of l.practica) if (e.antes && e.t !== 'parejas') for (const m of e.mide!) veces.set(m, (veces.get(m) ?? 0) + 1);
    expect(Math.max(...veces.values())).toBeLessThanOrEqual(3);
    const nunca = SECCION1.slice(0, -4).flatMap((l, i) => l.palabras.filter((p) => !SECCION1.slice(i + 1).some((x) => x.practica.some((e) => e.mide?.includes(p)))));
    expect(nunca).toEqual([]);
  });
  it('en una pregunta de elegir nunca se repite la buena entre las falsas ni se regala', () => {
    for (const l of [...SECCION1, ...EXTRAS1]) for (const e of l.practica) if (e.t === 'elegir' && e.ja) expect(e.opciones, `${l.id} ${e.pide}`).not.toContain(e.ja.replace(/。$/, ''));
  });
  it('cada lección tiene su dibujo, y no se repiten', () => {
    const d = [...SECCION1, ...EXTRAS1].map((l) => l.dibujo);
    expect(new Set(d).size).toBe(d.length);
    for (const x of d) expect(existsSync(`public/${x}.webp`), x).toBe(true);
  });
  it('cada columna del hiragana tiene su lección, en el orden de la tabla y sin dos seguidas', () => {
    const suyas = SECCION1.filter((l) => l.kana.length), n = suyas.map((l) => SECCION1.indexOf(l));
    expect(suyas.map((l) => l.kana.join(''))).toEqual(['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん']);
    for (let i = 1; i < n.length; i++) expect(n[i] - n[i - 1], suyas[i].titulo).toBeGreaterThan(1);
  });
  it('las lecciones van numeradas seguidas', () => { expect(SECCION1.map((l) => l.id)).toEqual(SECCION1.map((_, i) => `1.${i + 1}`)); expect(SECCION1.length).toBeLessThan(100); });
  it('enseña los 46 hiragana una sola vez', () => {
    const todos = SECCION1.flatMap((l) => l.kana);
    expect([...todos].sort()).toEqual(KANA.map((k) => k.hira).sort());
    expect(KANA).toHaveLength(46);
  });
  it('no repite palabras, y el acento cabe en la palabra', () => {
    expect(new Set(PALABRAS.map((p) => p.ja)).size).toBe(PALABRAS.length);
    for (const p of PALABRAS) if (p.acento !== null) expect(p.acento, p.ja).toBeLessThanOrEqual(golpes(p.ja).length);
  });
  it('hay trazos de todos los kana', () => {
    for (const k of KANA) for (const c of [k.hira, k.kata]) expect((trazos as Record<string, string[]>)[c]?.length, c).toBeGreaterThan(0);
  });
});

describe('leer japonés', () => {
  it('parte en golpes y lee', () => {
    expect(lee('かいしゃいん')).toBe('ka i sha i n');
    expect(lee('じょうず')).toBe('jo u zu');
    expect(lee('ゆっくり')).toBe('yu k ku ri');
    expect(lee('メール')).toBe('me e ru');
    expect(lee('は')).toBe('wa'); expect(lee('はい')).toBe('ha i'); expect(lee('こんにちは')).toBe('ko n ni chi wa');
    expect(lee('アルゼンチン')).toBe('a ru ze n chi n');
  });
  it('separa las piezas de la puntuación', () => { expect(grupos('はい、 ルイス-です。')).toEqual([['はい', '、'], ['ルイス', 'です', '。']]); });
  it('calcula la altura de la voz', () => {
    expect(altura('ねこ', 1)).toEqual({ moras: ['ね', 'こ'], altas: [true, false], despues: false });
    expect(altura('いぬ', 2)).toEqual({ moras: ['い', 'ぬ'], altas: [false, true], despues: false });
    expect(altura('わたし', 0)).toEqual({ moras: ['わ', 'た', 'し'], altas: [false, true, true], despues: true });
  });
  it('acepta kana, katakana y las formas habituales con letras latinas', () => {
    for (const t of ['わたし', 'ワタシ', 'watashi', ' Watasi ']) expect(acierta(t, 'わたし'), t).toBe(true);
    for (const t of ['ohayou', 'ohayō', 'おはよう']) expect(acierta(t, 'おはよう'), t).toBe(true);
    for (const t of ['ohayo', '', 'watash']) expect(acierta(t, t === 'ohayo' ? 'おはよう' : 'わたし'), t).toBe(false);
    expect(acierta("ten'in", 'てんいん')).toBe(true);
  });
});

describe('voces', () => {
  it('cada frase la dice quien toca', async () => {
    const { archivoKana, archivoVoz, quienContesta, quienDice, vozTexto } = await import('../../src/lib/voz');
    expect(quienDice('はじめまして。 ルイス-です。')).toBe('luis');
    expect(quienDice('わたし-は スペイン-じん-です。', 'Yo soy española.')).toBe('sara');
    for (const ja of ['サラ-さん、 お-くに-は どこ-です-か。', 'サラ-さん-の かばん-です。']) expect(quienDice(ja)).not.toBe('sara');
    expect(quienContesta('はい、 どうぞ。', 'sara')).not.toBe('sara');
    // は suelto es «ha»; como partícula, «wa»
    expect(archivoKana('は')).toBe('/voz/yui/kana-ha.mp3'); expect(archivoVoz('ken', 'わたし-は サラ-です。')).toBe('/voz/ken/watashi-wa-sara-desu.mp3');
    // Una pregunta no suena igual que una respuesta
    expect(archivoVoz('ken', 'だいじょうぶ？')).not.toBe(archivoVoz('ken', 'だいじょうぶ。'));
    expect(vozTexto('日本')).toBeUndefined(); expect(vozTexto('Buenos días')).toBeUndefined();
  });
});
