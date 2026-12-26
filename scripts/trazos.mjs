/**
 * Trae de KanjiVG (Ulrich Apel, CC BY-SA 3.0) el orden y la forma de los trazos de los kana
 * y los guarda en src/data/trazos.json. Solo hace falta repetirlo si se añaden caracteres.
 */
import { writeFile } from 'node:fs/promises';

const LETRAS = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん' + 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' + '人日本';
const trazos = {}, cola = [...LETRAS];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let c = cola.shift(); c; c = cola.shift()) {
    const r = await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${c.codePointAt(0).toString(16).padStart(5, '0')}.svg`);
    if (!r.ok) throw new Error(`${c}: ${r.status}`);
    // De cada dibujo solo se toman las líneas, y solo si son lo que esperamos
    const lineas = [...(await r.text()).matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
    if (!lineas.length || !lineas.every((d) => /^[MmCcSsLlHhVvZz0-9.,\s-]+$/.test(d))) throw new Error(`${c}: dibujo raro`);
    trazos[c] = lineas;
  }
}));
await writeFile('src/data/trazos.json', `${JSON.stringify(Object.fromEntries([...LETRAS].map((c) => [c, trazos[c]])), null, 0).replaceAll('],"', '],\n"')}\n`);
console.log(`${LETRAS.length} caracteres, ${Object.values(trazos).flat().length} trazos`);
