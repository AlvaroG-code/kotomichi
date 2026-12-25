import { expect, it, vi } from 'vitest';

// El motor se comporta como en un móvil
vi.stubGlobal('self', { name: 'ligero' });
const { vigilar } = await import('../../src/camino/mundo/motor');

/** Cuántas veces baja la calidad tras muchos cuadros iguales. */
function rebajas(ms: number, debido: number) {
  let bajadas = 0;
  const avisos: string[] = [], mira = vigilar(() => false, [() => bajadas++, () => bajadas++], (a) => { if (a.t !== 'ms') avisos.push(a.t); });
  for (let i = 0; i < 400; i++) mira(ms, debido, true);
  return [bajadas, avisos.includes('fallo')];
}

it('los 30 cuadros del reposo o del ahorro de batería no bajan la nitidez', () => {
  expect(rebajas(1000 / 30, 1000 / 30)).toEqual([0, false]);
  expect(rebajas(1000 / 30, 12)).toEqual([0, false]);
});

it('si va lento de verdad, baja la nitidez, y si ni así puede, deja las imágenes', () => {
  expect(rebajas(40, 12)).toEqual([2, false]);
  expect(rebajas(70, 12)).toEqual([2, true]);
});
