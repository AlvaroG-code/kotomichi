/** La portada enseña lo que ofrece la web, deja probarlo y lleva a empezar. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const abrir = async (page: Page, hechas: string[] = []) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((h) => { localStorage.setItem('kotomichi:3d', 'no'); if (h.length) localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: h.map((leccion) => ({ leccion, estado: 'hecha', mejor: 90 })), items: [] })); }, hechas);
  await page.goto('/');
};
test('se empieza por la parada 1 desde el principio y desde el final', async ({ page }) => {
  await abrir(page);
  const empezar = page.getByRole('link', { name: 'Empezar por la parada 1' });
  await expect(empezar).toHaveCount(2);
  await empezar.last().click();
  await expect(page).toHaveURL(/\/app\/leccion\/1-1\/$/);
});
test('quien ya ha empezado sigue por la lección que le toca', async ({ page }) => {
  await abrir(page, ['1.1', '1.2', '1.3']);
  await page.getByRole('link', { name: 'Seguir por la lección 1.4' }).first().click();
  await expect(page).toHaveURL(/\/app\/leccion\/1-4\/$/);
});
test('las cinco muestras se pueden usar', async ({ page }) => {
  const errores: string[] = [], pedidos: string[] = []; page.on('pageerror', (e) => errores.push(e.message)); page.on('request', (r) => { if (r.url().includes('/voz/')) pedidos.push(r.url().replace(/.*\/voz/, '')); });
  await abrir(page);
  const caja = page.locator('[data-bento]');
  await expect(caja.getByRole('heading', { level: 3 })).toHaveText(['Lecciones con voz', 'Kana con el dedo', 'Vocabulario con acento', 'Gramática por piezas', 'Repaso a tu ritmo']);
  await caja.getByRole('button', { name: 'Escuchar la escena' }).click();
  await expect.poll(() => pedidos.some((p) => p.startsWith('/sara/')), { timeout: 15000 }).toBe(true); expect(pedidos[0]).toMatch(/^\/yui\//);
  await expect(caja.getByRole('button', { name: 'Escuchar la escena' })).toBeVisible({ timeout: 15000 });
  await caja.getByRole('button', { name: 'Ver el trazo' }).click(); await expect(caja.locator('.tinta path')).toHaveCount(3);
  await caja.getByRole('button', { name: 'Ver el significado' }).click(); await expect(caja.locator('.naipe')).toHaveClass(/vuelta/); await expect(caja.getByRole('button', { name: 'Ver la palabra' })).toHaveAttribute('aria-pressed', 'true');
  await caja.getByRole('button', { name: 'さん', exact: true }).click(); await expect(caja.locator('[data-nota-pieza]')).toContainText('nunca con el tuyo');
  const si = caja.getByRole('button', { name: 'La sé', exact: true }), nota = caja.locator('[data-nota-repaso]');
  await si.click(); await expect(nota).toHaveText('Bien. Vuelve mañana.'); await si.click(); await expect(nota).toHaveText('Bien. Vuelve dentro de 3 días.');
  await caja.getByRole('button', { name: 'No la sé' }).click(); await expect(nota).toHaveText('No pasa nada. Vuelve mañana.');
  // Lo que se toca aquí es una muestra: no cuenta en el avance
  expect(await page.evaluate(() => localStorage.getItem('kotomichi:progreso'))).toBeNull(); expect(errores).toEqual([]);
});
test('trazar あ con el ratón: el primer trazo se da por bueno', async ({ page }) => {
  await abrir(page);
  const svg = page.locator('[data-bento] [data-tablero]'); await svg.scrollIntoViewIfNeeded();
  const puntos = await svg.evaluate((s) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', JSON.parse((s as SVGElement).dataset.lineas!)[0]); s.append(p); const l = p.getTotalLength(), r = s.getBoundingClientRect(), o = Array.from({ length: 12 }, (_, i) => { const q = p.getPointAtLength((l * i) / 11); return [r.left + (q.x / 109) * r.width, r.top + (q.y / 109) * r.height]; }); p.remove(); return o; });
  await page.mouse.move(puntos[0][0], puntos[0][1]); await page.mouse.down(); for (const [x, y] of puntos) await page.mouse.move(x, y); await page.mouse.up();
  await expect(page.locator('[data-nota-kana]')).toHaveText('Trazo 1 de 3.');
});
test('la tapa se abre al llegar y no estorba a quien usa el teclado', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'no'));
  await page.goto('/'); const mesa = page.locator('.mesa');
  await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
  await expect(mesa).toHaveClass(/tapada/);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.mesa')!.scrollIntoView(); });
  await expect(mesa).not.toHaveClass(/tapada|abre/, { timeout: 5000 }); await expect(page.locator('.tapa')).toBeHidden();
  await page.reload(); await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('link', { name: 'Ver las lecciones' }).first().focus(); await expect(page.locator('.tapa')).toBeHidden({ timeout: 5000 });
});
for (const colorScheme of ['light', 'dark'] as const) test(`la caja usada, en ${colorScheme}, se lee y cabe`, async ({ page }) => {
  await abrir(page); await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  await page.locator('[data-voltear]').click(); await page.locator('[data-que]').nth(1).click();
  const { violations } = await new AxeBuilder({ page }).include('[data-bento]').include('.salida').analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  for (const width of [2560, 1100, 833, 390, 320]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => { const c = document.querySelector('.caja')!.getBoundingClientRect(); return [document.documentElement.scrollWidth - document.documentElement.clientWidth, ...[...document.querySelectorAll('.caja article *')].filter((e) => !e.closest('.actor, .naipe, .oculto')).map((e) => Math.max(0, Math.round(e.getBoundingClientRect().right - c.right)))].reduce((a, b) => Math.max(a, b)); }), `a ${width}`).toBe(0); }
});
