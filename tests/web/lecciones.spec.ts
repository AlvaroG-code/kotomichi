import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { golpes } from '../../src/lib/japones';
import { EXTRAS1 } from '../../src/data/curso/extras1';
import { idDe } from '../../src/data/curso/repartir';
import { KANA } from '../../src/data/curso/kana';
import { SECCION1 } from '../../src/data/curso/seccion1';
import { archivoKana, archivoVoz, quienContesta, vozEjercicio, vozTexto } from '../../src/lib/voz';

const TODAS = [...SECCION1, ...EXTRAS1];
interface Dato { t: string; pide?: string; es?: string; ja?: string; opciones?: string[]; pares?: [string, string][]; turnos?: { opciones: string[] }[] }
const progreso = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('kotomichi:progreso') ?? '{"lecciones":[],"items":[]}') as { lecciones: { leccion: string; estado: string; mejor: number }[]; items: { tipo: string; item: string; estado: number; fallos: number }[] });
const lamina = (page: Page) => page.locator('.lamina.ver');
const ir = async (page: Page, id: string, paso = 1) => { await page.goto(`/app/leccion/${id}/#paso-${paso}`); await expect(page.locator('.lec')).toHaveClass(/activa/); };
/** Las lecciones se abren en orden: aquí se dan por hechas las que se pidan. */
const conHechas = (page: Page, ids = SECCION1.map((l) => l.id)) => page.addInitScript((hechas) => { if (!localStorage.getItem('kotomichi:progreso')) localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: hechas.map((leccion) => ({ leccion, estado: 'hecha', mejor: 1 })), items: [] })); }, ids);
/** Abre la lección por la lámina de ese tipo. */
const irA = async (page: Page, id: string, tipo: string) => { await page.goto(`/app/leccion/${id}/`); await ir(page, id, 1 + await page.locator('.lamina').evaluateAll((l, t) => l.findIndex((x) => (x as HTMLElement).dataset.tipo === t), tipo)); await page.reload(); await expect(lamina(page)).toHaveAttribute('data-tipo', tipo); };
/** Responde como lo haría una persona, leyendo la pantalla. */
async function responder(page: Page, datos: Dato[], mal = false) {
  const caja = page.locator('.practica.ver'), sinLectura = (m: Element[]) => m.map((x) => { const c = x.cloneNode(true) as HTMLElement; c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent!; }).join(''), que = await caja.locator('.pide').evaluateAll(sinLectura), titulo = (await caja.locator('h2').textContent())!;
  const tipo = { Elige: 'elegir', Une: 'parejas', Ordena: 'ordenar', Completa: 'completar', Escríbelo: 'escribir', Forma: 'armar', Conversación: 'charla', '¿Qué': 'oir' }[titulo.replace(/^(Otra vez|De otro día): /, '').split(' ')[0]];
  // Hay varias preguntas «¿Cómo se lee?»: se distinguen por lo que enseñan
  const ve = (await caja.locator('.muestra').evaluateAll(sinLectura)).replace(/\s/g, '');
  const e = tipo === 'oir' ? datos.find((x) => x.t === 'oir')! : datos.find((x) => x.t === tipo && x.t !== 'oir' && (x.pide ?? x.es)!.replace(/\s/g, '') === que.replace(/\s/g, '') && (tipo !== 'elegir' || (x.ja ?? '').replace(/[ -]/g, '') === ve))!;
  const seguir = page.locator('[data-seguir]');
  if (e.t === 'parejas') for (let i = 0; i < e.pares!.length; i++) { await caja.locator(`.a[data-i="${i}"]`).click(); await caja.locator(`.b[data-i="${i}"]`).click(); }
  else if (e.t === 'ordenar') { for (const p of e.ja!.replace(/[。、？]/g, '').split(/[ -]/)) await caja.locator(`.opciones .tecla[data-valor="${p}"]`).first().click(); await seguir.click(); }
  else if (e.t === 'armar') { for (const g of golpes(e.ja!)) await caja.locator(`.opciones .tecla[data-valor="${g.t}"]`).first().click(); await seguir.click(); }
  else if (e.t === 'charla') for (const t of e.turnos!) await caja.locator(`.turno .tecla[data-valor="${t.opciones[0]}"]`).click();
  else if (e.t === 'escribir') { await caja.locator('.escribe').fill(mal ? 'nada' : e.ja!); await seguir.click(); }
  else await caja.locator(`.tecla[data-valor="${mal ? e.opciones![1] : e.opciones![0]}"]`).click();
  await expect(caja.locator('.veredicto')).toHaveClass(mal ? /mal/ : /bien/);
}

for (const l of TODAS) {
  test(`la lección ${idDe(l)} se puede hacer entera y se guarda`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const n = SECCION1.indexOf(l), previa = l.extra ? SECCION1.findLast((x) => x.tema === l.tema) : SECCION1[n - 1];
    if (previa) await conHechas(page, [previa.id]);
    await ir(page, idDe(l));
    const datos = JSON.parse((await page.locator('.lec').getAttribute('data-practica'))!) as Dato[], seguir = page.locator('[data-seguir]');
    for (let i = 0; i < 60 && !await page.locator('.practica.ver').count(); i++) await seguir.click();
    // Se falla un ejercicio: tiene que volver a salir al final
    const falla = datos.findIndex((e, i) => i > 0 && e.t === 'elegir');
    let veces = 0;
    while (await page.locator('.practica.ver').count()) {
      if (!veces || veces === datos.length) await expect(page.locator('.practica h2')).toHaveText(veces ? /^Otra vez/ : /./);
      await responder(page, datos, veces === falla); await seguir.click(); veces++;
      expect(veces).toBeLessThan(25);
    }
    expect(veces).toBe(datos.length + 1);
    while (!await page.locator('.cierre.ver').count()) await seguir.click();
    // Al acabar, la barra está llena de punta a punta
    await expect(page.locator('.losas li:not(.hecha)')).toHaveCount(0); await expect(page.locator('.losas li').last()).toHaveClass('hecha');
    expect(await page.locator('.losas li').count()).toBe(await page.locator('.lamina').count());
    await expect.poll(() => page.locator('.losas li').evaluateAll((l) => l.every((x) => ['1', '1 1', 'none'].includes(getComputedStyle(x, '::after').scale)))).toBe(true);
    await expect(page.locator('.cierre')).toContainText(`${datos.length - 1} de ${datos.length} a la primera`);
    const p = await progreso(page);
    expect(p.lecciones.filter((x) => x.leccion !== previa?.id)).toEqual([{ leccion: l.id, estado: 'hecha', mejor: Math.round(((datos.length - 1) / datos.length) * 100) }]);
    const kana = [...(await page.locator('.lec').getAttribute('data-kana'))!];
    for (const k of kana) expect(p.items.find((x) => x.tipo === 'kana' && x.item === k)?.estado, k).toBe(1);
    expect(errores).toEqual([]);
    await page.goto('/app/parada/encuentros/');
    await expect(page.locator(`[data-id="${l.id}"]`)).toHaveClass(/hecha/);
  });
}

for (const colorScheme of ['light', 'dark'] as const) for (const width of [1440, 390]) {
  test(`todas las láminas son accesibles y caben (${colorScheme}, ${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    // Entre estas salen todas las láminas distintas. El cierre se mira aparte, porque hay que ganárselo
    const vistas = new Set<string>(); await conHechas(page);
    for (const id of ['1-1', '1-2', '1-3', '1-26', '1-extra-1']) {
      await page.goto(`/app/leccion/${id}/`);
      const tipos = await page.locator('.lamina').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.tipo!));
      for (const tipo of tipos) {
        if (tipo === 'cierre' || vistas.has(tipo)) continue;
        vistas.add(tipo);
        await irA(page, id, tipo);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${tipo} ${v.id}: ${v.nodes.map((x) => x.target).join(' | ')}`)).toEqual([]);
        expect(await lamina(page).evaluate((e) => e.scrollWidth - e.clientWidth), tipo).toBeLessThanOrEqual(1);
        await expect(page.locator('[data-seguir]')).toBeInViewport({ ratio: 1 });
      }
    }
    expect(vistas.size).toBe(12);
  });
}

test('ninguna palabra de ninguna lección se sale en un móvil pequeño', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await conHechas(page);
  for (const l of TODAS) {
    await ir(page, idDe(l));
    const mal = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.lamina .g, .lamina .cartel, .desmontada li, .lineas li')].filter((e) => { const r = e.getBoundingClientRect(), m = e.closest('.lamina')!.getBoundingClientRect(); return r.width > 0 && (r.right > m.right + 1 || r.left < m.left - 1); }).map((e) => e.textContent));
    expect(mal, idDe(l)).toEqual([]);
  }
});

test('la lección se lee entera sin JavaScript', async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://localhost:4322' }), page = await contexto.newPage();
  for (const [id, t] of [['1-8', 'Encantado. Soy Ken.'], ['1-8', 'encantado, encantada'], ['1-31', 'Un poste y una panza redonda'], ['1-31', 'jardín'], ['1-10', 'Watashi significa yo.'], ['1-10', 'cierra la frase'], ['1-10', 'Yo soy estudiante.'], ['1-extra-1', 'Cuatro parejas engañosas']]) await page.goto(`/app/leccion/${id}/`), await expect(page.getByText(t).first()).toBeVisible();
  await contexto.close();
});

test('la lectura desaparece de los kana aprendidos, y se recupera', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: [{ leccion: '1.9', estado: 'hecha', mejor: 90 }], items: [{ tipo: 'kana', item: 'わ', estado: 1, dias_acierto: 1, fallos: 0, memoria: 0, proxima: null }] })));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await irA(page, '1-10', 'ejemplos');
  const frase = page.locator('.ejemplos .fr').first(), wa = frase.locator('rt').first(), ta = frase.locator('rt').nth(1);
  await expect(wa).toHaveCSS('opacity', '0'); await expect(ta).toHaveCSS('opacity', '1');
  await frase.click(); await expect(wa).toHaveCSS('opacity', '1');
  await frase.click(); await expect(wa).toHaveCSS('opacity', '0');
  await page.getByRole('button', { name: 'Romaji' }).click(); await expect(wa).toHaveCSS('opacity', '1');
});

test('se puede ir atrás, recargar y seguir por donde iba', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await conHechas(page); await ir(page, '1-2', 2);
  await expect(lamina(page)).toHaveClass(/palabras/);
  await page.getByRole('button', { name: 'Atrás' }).click(); await expect(lamina(page)).toHaveClass(/kana/);
  await page.reload(); await expect(lamina(page)).toHaveClass(/kana/);
  await page.getByRole('link', { name: 'Salir de la lección' }).click(); await expect(page).toHaveURL(/parada\/encuentros/);
});

test('el vídeo avanza solo, se pausa y va más despacio', async ({ page }) => {
  await irA(page, '1-1', 'video');
  const plano = page.locator('.planos .ver .subtitulo'), uno = await plano.textContent();
  await expect(plano).not.toHaveText(uno!, { timeout: 9000 });
  await page.getByRole('button', { name: 'Pausa', exact: true }).click();
  const dos = await plano.textContent(); await page.waitForTimeout(5500); await expect(plano).toHaveText(dos!);
  await page.getByRole('button', { name: '0,75×' }).click(); await expect(page.getByRole('button', { name: '0,75×' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Pasar a la escena siguiente' }).click(); await expect(plano).not.toHaveText(dos!);
});

test('repasar los trazos: acepta el bueno y rechaza el malo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await conHechas(page); await irA(page, '1-21', 'kana');
  // へ tiene un solo trazo
  await page.getByRole('button', { name: 'へ, he' }).click();
  const caja = page.locator('[data-tablero]'), nota = page.locator('[data-trazo-nota]'), b = (await caja.boundingBox())!, en = (x: number, y: number): [number, number] => [b.x + (x / 109) * b.width, b.y + (y / 109) * b.height];
  await page.mouse.move(...en(90, 90)); await page.mouse.down(); await page.mouse.move(...en(20, 95), { steps: 6 }); await page.mouse.up();
  await expect(nota).toContainText('Casi');
  const puntos = await page.evaluate(() => { const d = document.querySelector<HTMLElement>('.dato.ver')!, p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', (JSON.parse(d.dataset.trazos!) as string[])[0]); const l = p.getTotalLength(); return Array.from({ length: 12 }, (_, i) => { const q = p.getPointAtLength((l * i) / 11); return [q.x + 3, q.y - 3] as [number, number]; }); });
  await page.mouse.move(...en(...puntos[0])); await page.mouse.down(); for (const q of puntos) await page.mouse.move(...en(...q)); await page.mouse.up();
  await expect(nota).toHaveText('¡Eso es!');
});

test('la práctica de kana no chiva la respuesta, puntúa y colorea la tabla', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/kana/');
  await expect(page.locator('[data-n="1"]')).toHaveText('0');
  await page.getByRole('button', { name: 'Practicar' }).click();
  const LEE: Record<string, string> = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o' }, caja = page.locator('[data-ejercicios]'), seguir = page.locator('[data-seguir]');
  for (let i = 0; i < 5; i++) { await caja.locator(`.a[data-i="${i}"]`).click(); await caja.locator(`.b[data-i="${i}"]`).click(); }
  await seguir.click();
  for (let i = 0; i < 5; i++) {
    const sinLectura = (m: Element[]) => m.map((x) => { const c = x.cloneNode(true) as HTMLElement; c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent!; }).join(''), que = await caja.locator('.pide').evaluateAll(sinLectura), lee = que.match(/«(.+)»/)?.[1];
    // De oído: el nombre del audio dice cuál es, y las opciones no llevan lectura
    if (que === 'Escucha y elige el kana') { await expect(caja.locator('.tecla rt')).toHaveCount(0); const son = (await caja.locator('.oreja .oye').getAttribute('data-oye'))!.match(/kana-(\w+)\.mp3/)![1]; await caja.locator(`.tecla[data-valor="${Object.keys(LEE).find((k) => LEE[k] === son)}"]`).click(); }
    else if (lee) { await expect(caja.locator('.tecla rt')).toHaveCount(0); await caja.locator(`.tecla[data-valor="${Object.keys(LEE).find((k) => LEE[k] === lee)}"]`).click(); }
    else await caja.locator(`.tecla[data-valor="${LEE[(await caja.locator('.enorme').textContent())!]}"]`).click();
    await seguir.click();
  }
  await expect(caja).toContainText('Has acertado 6 de 6');
  await page.getByRole('button', { name: 'Volver a la tabla' }).click();
  await expect(page.locator('[data-n="1"]')).toHaveText('5');
});

test('Inicio y la parada proponen la lección que toca', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: [{ leccion: '1.1', estado: 'hecha', mejor: 90 }, { leccion: '1.2', estado: 'empezada', mejor: 0 }], items: [] })));
  await page.goto('/app/');
  await expect(page.locator('[data-toca]')).toHaveAttribute('href', /leccion\/1-2\/$/);
  await expect(page.locator('[data-faltan]')).toHaveText('Tema 1 de 8: quedan 2 lecciones cortas');
  await page.goto('/app/parada/encuentros/');
  await expect(page.locator('.boton[data-toca]')).toHaveText('Seguir con la lección 1.2');
});

test('la parada enseña los temas, los Extra no cuentan para avanzar y la cabecera no baja', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((hechas) => localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: hechas.map((leccion) => ({ leccion, estado: 'hecha', mejor: 90 })), items: [] })), SECCION1.filter((l) => l.tema <= 3).map((l) => l.id));
  await page.goto('/app/parada/encuentros/');
  await expect(page.locator('.senda [data-tema]')).toHaveCount(8); await expect(page.locator('.senda [data-extra]')).toHaveCount(3);
  await expect(page.locator('.boton[data-toca]')).toHaveText('Empezar la lección 1.12');
  await page.locator('[data-id="1.32"]').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { level: 1 })).not.toBeInViewport();
  for (const s of await page.locator('.senda img').evaluateAll((l) => l.map((i) => (i as HTMLImageElement).src))) expect((await page.request.get(s)).ok(), s).toBe(true);
});

test('las lecciones se abren en orden, también si se entra por la dirección', async ({ page }) => {
  await page.goto('/app/parada/encuentros/');
  await expect(page.locator('.senda [data-id="1.1"] a')).toHaveAttribute('href', /1-1/);
  await expect(page.locator('.senda [data-id="1.2"] a')).not.toHaveAttribute('href');
  await expect(page.locator('.senda [data-id="1.2"]')).toContainText('se abre al terminar la 1.1');
  await page.goto('/app/leccion/1-7/');
  await expect(page.getByRole('heading', { name: 'Esta lección todavía está cerrada' })).toBeVisible(); await expect(page.locator('.lamina').first()).toBeHidden();
  const { violations } = await new AxeBuilder({ page }).analyze(); expect(violations.map((v) => v.id)).toEqual([]);
  await page.getByRole('link', { name: 'Ir a la lección 1.1' }).click(); await expect(page.locator('.lec')).toHaveClass(/activa/);
  // Con la 1.1 hecha se abre la 1.2, y solo esa
  await page.evaluate(() => localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: [{ leccion: '1.1', estado: 'hecha', mejor: 50 }], items: [] })));
  await page.goto('/app/leccion/1-2/'); await expect(page.locator('.lec')).toHaveClass(/activa/);
  await page.goto('/app/leccion/1-3/'); await expect(page.locator('.lec')).toHaveClass(/cerrada/);
});

test('en una conversación, fallar da una pista y no deja seguir hasta acertar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await conHechas(page);
  await irA(page, '1-3', 'practica');
  const datos = JSON.parse((await page.locator('.lec').getAttribute('data-practica'))!) as Dato[], caja = page.locator('.practica.ver'), seguir = page.locator('[data-seguir]');
  while (!(await caja.locator('h2').textContent())!.startsWith('Conversación')) { await responder(page, datos); await seguir.click(); }
  await caja.locator('.turno .tecla[data-valor="おやすみなさい。"]').click();
  await expect(caja.locator('.pista')).toContainText('Acabáis de encontraros'); await expect(seguir).toBeDisabled(); await expect(caja.locator('.suyo .es')).toBeHidden();
  const { violations } = await new AxeBuilder({ page }).analyze(); expect(violations.map((v) => v.id)).toEqual([]);
  for (const x of ['こんばんは。', 'またね。', 'おやすみなさい。']) await caja.locator(`.turno .tecla[data-valor="${x}"]`).click();
  await expect(caja.locator('.veredicto')).toHaveClass(/mal/); await expect(caja.locator('.suyo .es').first()).toBeVisible(); await seguir.click();
  await expect(caja.locator('h2')).toHaveText('Otra vez: Conversación');
});

test('Encuentros, Camino y Perfil enseñan el avance de verdad', async ({ page }) => {
  await page.goto('/app/parada/encuentros/');
  await expect(page.locator('[data-tema="1"] [data-cuenta]')).toHaveText('0 de 3'); await expect(page.locator('[data-quedan]')).toHaveText(`Te quedan ${SECCION1.length} lecciones para llegar hasta aquí.`);
  await page.goto('/app/camino/'); await expect(page.locator('[data-llevas]')).toHaveText('Empiezas aquí');
  await page.goto('/app/perfil/'); await expect(page.locator('[data-nada]')).toBeVisible();
  // El tema 1, una lección del 2 y un Extra, que no cuenta
  await page.evaluate(() => localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: ['1.1', '1.2', '1.3', '1.4', '1.91'].map((leccion) => ({ leccion, estado: 'hecha', mejor: 90 })), items: [{ tipo: 'kana', item: 'あ', estado: 1 }, { tipo: 'kana', item: 'い', estado: 0 }, { tipo: 'palabra', item: 'いえ', estado: 1 }].map((x) => ({ ...x, dias_acierto: 1, fallos: 0, memoria: 0, proxima: null })) })));
  await page.goto('/app/parada/encuentros/');
  await expect(page.locator('.senda .completo')).toHaveCount(1); await expect(page.locator('[data-tema="1"] [data-cuenta]')).toHaveText('completo'); await expect(page.locator('[data-tema="2"] [data-cuenta]')).toHaveText('1 de 4');
  await expect(page.locator('[data-losa]')).toHaveCount(SECCION1.length); await expect(page.locator('[data-losa].hecha')).toHaveCount(4); await expect(page.locator('[data-losa].ahora')).toHaveAttribute('data-losa', '1.5');
  await page.goto('/app/camino/'); await expect(page.locator('[data-llevas]')).toHaveText(`Llevas 4 de ${SECCION1.length} lecciones`);
  await page.goto('/app/perfil/');
  for (const [que, n] of [['lecciones', '4'], ['temas', '1'], ['kana', '1'], ['palabras', '1']]) await expect(page.locator(`[data-mio=${que}]`)).toHaveText(n, { timeout: 15000 });
  await expect(page.locator('[data-puedo] li')).toHaveText([SECCION1[3].logro, SECCION1[2].logro, SECCION1[1].logro]); await expect(page.locator('[data-nada]')).toBeHidden();
});

test('con todas las lecciones hechas, la meta lo celebra y es accesible', async ({ page }) => {
  await conHechas(page); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/app/parada/encuentros/');
  await expect(page.locator('.senda .completo')).toHaveCount(8); await expect(page.locator('[data-quedan]')).toContainText('Has llegado'); await expect(page.locator('[data-van]')).toHaveText('¡Las has hecho todas!');
  const { violations } = await new AxeBuilder({ page }).analyze(); expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
});

test('las tarjetas flotan, el torii se levanta y su cuerda se mece; con menos movimiento, nada', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/app/parada/encuentros/'); await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
  // Mira 5 s de un vaivén de 9,6: en el peor momento ve la mitad del recorrido, unos 4 px. Parado daría 0
  const recorre = (s: string, que: 'top' | 'giro', miradas = 26) => page.locator(s).evaluate(async (e, { que, miradas }) => { const t = new Set<number>(); let a = Infinity, b = -Infinity; for (let i = 0; i < miradas; i++) { const v = que === 'top' ? e.getBoundingClientRect().top + scrollY : new DOMMatrix(getComputedStyle(e).transform).c * 100; t.add(v); a = Math.min(a, v); b = Math.max(b, v); await new Promise((r) => setTimeout(r, 200)); } return b - a; }, { que, miradas });
  await expect(page.locator('[data-id="1.1"]')).toHaveClass(/vista/); await expect(page.locator('[data-id="1.32"]')).not.toHaveClass(/vista/); await expect(page.locator('[data-meta]')).toHaveClass(/espera/);
  expect(await recorre('[data-id="1.1"] a', 'top')).toBeGreaterThan(2);
  await page.locator('[data-meta]').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator('[data-meta]')).not.toHaveClass(/espera/); await expect(page.locator('[data-id="1.1"]')).not.toHaveClass(/vista/);
  expect(await recorre('.puerta .cuerda', 'giro')).toBeGreaterThan(3);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload();
  await expect(page.locator('[data-meta]')).not.toHaveClass(/espera/); expect(await recorre('[data-id="1.32"] a', 'top', 6)).toBe(0); expect(await recorre('.puerta .cuerda', 'giro', 6)).toBe(0);
});

/** Sustituye el reproductor para saber qué suena sin oírlo. */
const conOido = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { dichos: string[] }; w.dichos = [];
  HTMLMediaElement.prototype.play = function () { if (!this.src.startsWith('blob:')) w.dichos.push(new URL(this.src).pathname); setTimeout(() => { this.dispatchEvent(new Event('playing')); setTimeout(() => this.dispatchEvent(new Event('ended')), 60); }, 5); return Promise.resolve(); };
});
const dichos = (page: Page) => page.evaluate(() => (window as unknown as { dichos: string[] }).dichos);

test('todo lo que se puede escuchar tiene su audio', async ({ page, request }) => {
  const faltan: string[] = [], vistos = new Set<string>();
  for (const ruta of [...TODAS.map((l) => `/app/leccion/${idDe(l)}/`), '/app/gramatica/', '/app/kana/']) {
    const html = await (await request.get(ruta)).text();
    for (const m of html.matchAll(/data-(?:oye|suena)="([^"]*)"/g)) for (const a of m[1].split(' ')) vistos.add(a);
  }
  for (const l of TODAS) for (const e of l.practica) {
    const de = vozEjercicio(e); if (de) vistos.add(de);
    if (e.t === 'oir') expect(de, e.ja).toBeTruthy();
    if (e.t === 'parejas') for (const [a] of e.pares) { const v = vozTexto(a); if (v) vistos.add(v); }
    if (e.t === 'charla') for (const x of e.turnos) { if (x.ja) vistos.add(archivoVoz(e.con, x.ja)); vistos.add(archivoVoz(quienContesta(x.opciones[0], e.con), x.opciones[0])); }
  }
  for (const k of KANA) vistos.add(archivoKana(k.kata)!);
  expect(vistos.size).toBeGreaterThan(400);
  for (const a of vistos) { const x = await request.get(a); if (!a || x.status() !== 200 || (await x.body()).length < 3000) faltan.push(a); }
  expect(faltan).toEqual([]);
  await page.goto('/creditos/'); for (const v of ['九州そら', '冥鳴ひまり', '東北イタコ', '青山龍星', '麒ヶ島宗麟']) await expect(page.locator('main')).toContainText(`VOICEVOX:${v}`);
});

test('el ejercicio de oído suena solo, se repite y se puede leer si no puedes escuchar', async ({ page }) => {
  await conOido(page); await irA(page, '1-1', 'practica');
  const datos = JSON.parse((await page.locator('.lec').getAttribute('data-practica'))!) as Dato[];
  while (!(await page.locator('.practica h2').textContent())!.includes('oyes')) { await responder(page, datos); await page.locator('[data-seguir]').click(); }
  await expect.poll(async () => (await dichos(page)).at(-1)).toMatch(/^\/voz\/\w+\/ohayou\.mp3$/);
  await expect(page.locator('.practica .fr')).toHaveCount(0);
  const antes = (await dichos(page)).length; await page.getByRole('button', { name: 'Escuchar otra vez' }).click(); expect((await dichos(page)).length).toBe(antes + 1);
  await page.getByRole('button', { name: 'Ahora no puedo escuchar' }).click(); await expect(page.locator('.practica .muestra')).toContainText('お');
  await responder(page, datos);
});

test('con el sonido apagado nada habla solo, pero el botón de escuchar sí', async ({ page }) => {
  await conOido(page); await page.addInitScript(() => localStorage.setItem('kotomichi:sonido', 'no'));
  await page.goto('/app/leccion/1-1/'); await expect(page.locator('.lec')).toHaveClass(/activa/); await page.locator('[data-seguir]').click(); await page.waitForTimeout(400);
  expect(await dichos(page)).toEqual([]);
  await page.locator('.lineas .ver .oye').click(); expect(await dichos(page)).toEqual(['/voz/sara/ohayougozaimasu.mp3']);
});

test('las palabras se oyen en dos voces y las frases, en la de su personaje', async ({ page }) => {
  await conOido(page); await irA(page, '1-1', 'palabras'); const b = page.locator('.palabras .oye').first();
  await b.click(); await b.click(); expect((await dichos(page)).slice(-2)).toEqual(['/voz/yui/ohayou.mp3', '/voz/ken/ohayou.mp3']);
  await ir(page, '1-1', 1); await page.reload(); await expect.poll(async () => (await dichos(page)).at(-1)).toBe('/voz/mori/ohayougozaimasu.mp3');
});
