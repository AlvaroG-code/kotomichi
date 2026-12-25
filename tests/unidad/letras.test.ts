import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { caracteresUsados } from '../../scripts/letras.mjs';

test('las letras recortadas incluyen todos los caracteres de la web (si falla: npm run letras)', async () => {
  const incluidos = new Set(await readFile('scripts/caracteres.txt', 'utf8'));
  const faltan = [...(await caracteresUsados())].filter((c) => !incluidos.has(c));
  expect(faltan).toEqual([]);
});
