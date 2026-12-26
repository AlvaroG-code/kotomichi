/** El repaso diario, el vocabulario e Inicio con progreso de verdad. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { KANA } from '../../src/data/curso/kana';
import { cortoDe, PALABRAS } from '../../src/data/curso/palabras';

const HOY = '2027-01-10', cosa = (tipo: string, item: string, mas = {}) => ({ tipo, item, estado: 1, dias_acierto: 1, fallos: 0, memoria: 2.31, dificultad: 2.12, proxima: HOY, ultimo: '2027-01-09', fallado: null, de_oido: false, del_espanol: false, ...mas });
const HECHAS = ['1.1', '1.2', '1.3', '1.4', '1.5'];
/** Un navegador con ese progreso y ese día en el reloj. */
async function con(page: Page, items: unknown[], { dia = HOY, hechas = HECHAS } = {}) {
  await page.clock.install({ time: new Date(`${dia}T10:00:00`) }); await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((p) => { if (!localStorage.getItem('kotomichi:progreso')) localStorage.setItem('kotomichi:progreso', JSON.stringify(p)); }, { lecciones: hechas.map((leccion) => ({ leccion, estado: 'hecha', mejor: 90 })), items });
}
const guardado = (page: Page) => page.evaluate(() => Object.fromEntries((JSON.parse(localStorage.getItem('kotomichi:progreso')!) as { items: { item: string }[] }).items.map((x) => [x.item, x])) as Record<string, Record<string, unknown>>);
/** Contesta mirando la pantalla. Con `mal`, elige otra. */
async function contestar(page: Page, mal = false) {
  const caja = page.locator('[data-ejercicios]'), sinLectura = (e: Element) => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent!.trim(); }, pide = await caja.locator('.pide').evaluate(sinLectura), seguir = page.locator('[data-seguir]');
  const es = (t: string) => PALABRAS.find((p) => cortoDe(p.ja).toLowerCase() === t.toLowerCase())!.ja, titulo = (await caja.locator('h2').textContent())!;
  let item = '';
  if (/Forma/.test(titulo)) { item = es(pide); for (const c of item) await caja.locator(`.opciones .tecla[data-valor="${c}"]`).first().click(); await seguir.click(); }
  else if (/Escr/.test(titulo)) { item = es(pide); await caja.locator('.escribe').fill(item); await seguir.click(); }
  else {
    let buena: string;
    if (/oyes/.test(titulo)) {
      const son = (await caja.locator('.oreja .oye').getAttribute('data-oye'))!.split('/').pop()!.replace('.mp3', ''), kana = KANA.find((k) => `kana-${k.lee}` === son);
      if (kana) item = buena = kana.hira; else { const ops = await caja.locator('.tecla').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.valor!)); item = ops.map(es).find((ja) => LEE[ja] === son)!; buena = cortoDe(item); }
    } else if (/significa/.test(pide)) { item = await caja.locator('.muestra').evaluate(sinLectura); buena = cortoDe(item); }
    else if (/se lee/.test(pide)) { item = await caja.locator('.muestra').evaluate(sinLectura); buena = KANA.find((k) => k.hira === item)!.lee; }
    else item = buena = KANA.find((k) => k.lee === pide.match(/«(.+)»/)![1])!.hira;
    if (mal) await caja.locator(`.tecla:not([data-valor="${buena}"])`).first().click(); else await caja.locator(`.tecla[data-valor="${buena}"]`).click();
  }
  await expect(caja.locator('.veredicto')).toHaveClass(mal ? /mal/ : /bien/); await seguir.click();
  return item;
}
const LEE: Record<string, string> = { いえ: 'ie', えき: 'eki', さようなら: 'sayounara', おはよう: 'ohayou' };

test('el repaso entero: puntúa, guarda cada tarjeta en su cajón y cuenta qué ha cambiado', async ({ page }) => {
  const errores: string[] = []; page.on('pageerror', (e) => errores.push(e.message));
  await con(page, [cosa('palabra', 'いえ'), cosa('palabra', 'えき', { dias_acierto: 2, de_oido: true, memoria: 9, ultimo: '2027-01-07' }), cosa('kana', 'あ', { dias_acierto: 2, memoria: 9, ultimo: '2027-01-07' }), cosa('palabra', 'おはよう', { estado: 2, dias_acierto: 3, memoria: 12, de_oido: true, del_espanol: true, ultimo: '2027-01-03' }), cosa('palabra', 'ここ', { proxima: '2027-01-11' })]);
  await page.goto('/app/repaso/');
  await expect(page.locator('[data-dice]')).toHaveText('Hoy tocan 3 palabras y 1 kana. Es un minuto.');
  await expect(page.locator('[data-cuantas]')).toHaveText(['4', '1', '0', '0', '0']);
  await page.getByRole('button', { name: 'Empezar' }).click();
  let fallo = '';
  for (let i = 0; i < 5; i++) { const antes = await page.locator('[data-ejercicios] h2').textContent(), puede = !fallo && !/Forma|Escr/.test(antes!); const item = await contestar(page, puede); if (puede) fallo = item; }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Repaso hecho');
  await expect(page.locator('[data-dice]')).toContainText('Has acertado 3 de 4 a la primera. Por hoy has terminado.');
  await expect(page.locator('[data-cuantas]').first()).toHaveText('0');
  const g = await guardado(page);
  expect(g[fallo]).toMatchObject({ fallos: 1, proxima: '2027-01-11', fallado: HOY });
  for (const x of ['いえ', 'えき', 'あ', 'おはよう']) { expect(g[x].ultimo, x).toBe(HOY); expect((g[x].proxima as string) > HOY, x).toBe(true); }
  if (fallo !== 'えき') await expect(page.locator('[data-cambios]')).toContainText('えきsube a «Casi aprendida»');
  await page.locator('[data-cajon="1"]').click();
  await expect(page.locator('[data-dentro]')).toContainText('ここ');
  await expect(page.getByRole('link', { name: 'Ir a la lección 1.6' })).toHaveAttribute('href', '/app/leccion/1-6/');
  expect(errores).toEqual([]);
});
test('leer la palabra en vez de escucharla no cuenta como acierto de oído', async ({ page }) => {
  await con(page, [cosa('palabra', 'いえ')]);
  await page.goto('/app/repaso/'); await page.getByRole('button', { name: 'Empezar' }).click();
  await page.getByRole('button', { name: 'Ahora no puedo escuchar' }).click(); await contestar(page);
  expect((await guardado(page))['いえ']).toMatchObject({ dias_acierto: 2, de_oido: false });
});
test('con muchas tarjetas van de 15 en 15, y dejarlo a medias guarda lo hecho', async ({ page }) => {
  await con(page, KANA.slice(0, 20).map((k) => cosa('kana', k.hira)));
  await page.goto('/app/'); await expect(page.locator('[data-repasar]')).toHaveText('Repasar 15 tarjetas'); await expect(page.locator('[data-repasar-dice]')).toHaveText('Hay 20. Van de 15 en 15');
  await page.goto('/app/repaso/'); await page.getByRole('button', { name: 'Empezar' }).click();
  await contestar(page); await contestar(page);
  await page.getByRole('button', { name: 'Dejarlo' }).click();
  await expect(page.locator('[data-cuantas]').first()).toHaveText('18');
});
test('lo aprendido hoy en una lección vuelve mañana', async ({ page }) => {
  await con(page, [cosa('palabra', 'おはよう', { proxima: '2027-01-11', ultimo: HOY })]);
  await page.goto('/app/repaso/');
  await expect(page.locator('[data-dice]')).toHaveText('Hoy no te toca repasar nada. Lo siguiente está en el cajón «Mañana»: 1 tarjeta.');
  await page.clock.setSystemTime(new Date('2027-01-11T08:00:00')); await page.reload();
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible();
});
test('sin nada empezado, el repaso y el vocabulario dicen por dónde empezar', async ({ page }) => {
  await con(page, [], { hechas: [] });
  await page.goto('/app/repaso/'); await expect(page.getByRole('link', { name: 'Ir a la lección 1.1' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Empezar' })).toBeHidden();
  await page.goto('/app/vocabulario/'); await expect(page.getByRole('heading', { name: 'Todavía no tienes palabras' })).toBeVisible();
  await page.goto('/app/'); await expect(page.locator('[data-repasar]')).toHaveText('El repaso empieza mañana');
});

const VARIADO = [cosa('palabra', 'いえ'), cosa('palabra', 'おはよう', { estado: 2, dias_acierto: 4, de_oido: true, memoria: 25, proxima: '2027-01-16' }), cosa('palabra', 'えき', { estado: 3, dias_acierto: 6, de_oido: true, del_espanol: true, memoria: 40, proxima: '2027-02-10' })];
test('el vocabulario enseña solo lo visto, con su estado, su ficha y sus filtros', async ({ page }) => {
  await con(page, VARIADO);
  await page.goto('/app/vocabulario/#いえ');
  const filas = page.locator('[data-palabra]:visible'), izq = page.locator('[data-izq]');
  await expect(page.locator('.kj', { hasText: /^ねこ$/ })).toBeHidden();
  await expect(izq.locator('.ja')).toContainText('家'); await expect(izq).toContainText('En curso. Para «Casi aprendida» falta acertar en 2 días más y acertarla de oído.'); await expect(izq).toContainText('Te toca repasarla hoy.');
  await page.getByRole('button', { name: 'Ver el significado' }).click(); await expect(izq.locator('.naipe')).toHaveClass(/vuelta/); await expect(izq.getByRole('heading')).toHaveText('casa');
  await page.getByRole('radio', { name: /Aprendidas 1/ }).check({ force: true }); await expect(filas).toHaveCount(1); await expect(izq).toContainText('Aprendida. Ya la sabes.'); await expect(izq).toContainText('dentro de 31 días');
  await page.getByRole('radio', { name: /Todas/ }).check({ force: true }); await page.getByRole('radio', { name: /おはよう buenos días Casi/ }).check({ force: true }); await expect(izq).toContainText('dentro de 6 días');
  await expect(page.getByRole('link', { name: /Hoy te toca 1 tarjeta/ })).toHaveAttribute('href', '/app/repaso/');
});
test('Inicio cuenta el repaso de verdad y propone una palabra vista', async ({ page }) => {
  await con(page, VARIADO); await page.goto('/app/');
  await expect(page.locator('[data-repasar]')).toHaveText('Repasar 1 tarjeta'); await expect(page.locator('[data-gesto=repaso]')).toHaveAttribute('href', '/app/repaso/');
  const palabra = (await page.locator('[data-palabra]').textContent())!; expect(PALABRAS.some((p) => p.ja === palabra)).toBe(true);
  await page.locator('.palabra a').click(); await expect(page.locator('[data-izq] .ja')).toContainText(PALABRAS.find((p) => p.ja === palabra)!.kanji ?? palabra);
});
for (const colorScheme of ['light', 'dark'] as const) test(`repaso y vocabulario con datos en ${colorScheme}: accesibles y sin desbordes`, async ({ page }) => {
  await con(page, VARIADO); await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  const mirar = async (donde: string) => {
    const { violations } = await new AxeBuilder({ page }).analyze(); expect(violations.map((v) => `${donde} ${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    for (const width of [1920, 1024, 390, 320]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${donde} a ${width}`).toBe(0); }
  };
  await page.goto('/app/vocabulario/'); await mirar('vocabulario'); await page.getByRole('button', { name: 'Ver el significado' }).click(); await mirar('dorso');
  await page.goto('/app/repaso/'); await mirar('cajones'); await page.getByRole('button', { name: 'Empezar' }).click(); await mirar('tarjeta');
});
