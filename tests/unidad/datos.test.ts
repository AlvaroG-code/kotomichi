import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { menu } from '../../src/data/menu';
import { secciones } from '../../src/data/secciones';

test('las secciones van numeradas del 1 al 8 y no repiten id', () => {
  expect(secciones.map((s) => s.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(new Set(secciones.map((s) => s.id)).size).toBe(8);
});

test('la lectura de cada sección está solo en hiragana', () => {
  for (const s of secciones) expect(s.lectura).toMatch(/^[ぁ-ゖー]+$/);
});

test('cada pestaña del menú tiene su página', () => {
  for (const m of menu) {
    const ruta = m.ruta.replace(/\/$/, '');
    expect(existsSync(`src/pages${ruta}.astro`) || existsSync(`src/pages${ruta}/index.astro`), m.ruta).toBe(true);
  }
});

test('cada sección y cada pestaña tiene su imagen para cuando no hay 3D', () => {
  for (const s of secciones) expect(existsSync(`public/islas/${s.id}.webp`), s.id).toBe(true);
  for (const t of ['kana', 'kanji', 'vocabulario', 'clasificacion', 'perfil']) expect(existsSync(`public/islas/tab-${t}.webp`), t).toBe(true);
});
