import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';

const paginas = ['/', '/creditos/', '/no-existe/', '/app/', '/app/camino/', '/app/kana/', '/app/kanji/', '/app/vocabulario/', '/app/clasificacion/', '/app/perfil/', '/app/ajustes/', '/app/cuenta/', '/privacidad/', '/app/parada/encuentros/', '/app/gramatica/', '/app/leccion/1-1/', '/app/leccion/1-10/', '/app/leccion/1-extra-1/'];

for (const ruta of paginas) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${ruta} en ${colorScheme}: accesible, sin errores y sin desbordes`, async ({ page }) => {
      const errores: string[] = [];
      page.on('pageerror', (e) => errores.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && ruta !== '/no-existe/') errores.push(m.text()); });
      page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/no-existe/')) errores.push(`${r.status()} ${r.url()}`); });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const respuesta = await page.goto(ruta);
      expect(respuesta!.status()).toBe(ruta === '/no-existe/' ? 404 : 200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('data-tema', colorScheme === 'dark' ? 'oscuro' : 'claro');
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
      for (const width of [1920, 1440, 1024, 390]) {
        await page.setViewportSize({ width, height: 800 });
        const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(sobra, `desborde a ${width} px`).toBe(0);
      }
      expect(errores).toEqual([]);
    });
  }
}

/** Pulsa donde está el elemento en ese momento, como una persona: las tarjetas flotan y Playwright esperaría a que se parasen. */
async function pulsar(que: Locator, dedo = false) {
  // Primero termina de abrirse el rollo de la entrada
  await expect(que.page().locator('.telon')).toBeHidden({ timeout: 12000 });
  await expect(que).toBeVisible();
  await que.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const { x, y, width, height } = (await que.boundingBox())!, page = que.page();
  await (dedo ? page.touchscreen.tap(x + width / 2, y + height / 2) : page.mouse.click(x + width / 2, y + height / 2));
}

test('todos los enlaces internos llevan a una página que existe', async ({ page, request }) => {
  const enlaces = new Set<string>();
  for (const ruta of paginas) {
    await page.goto(ruta);
    for (const h of await page.locator('a[href^="/"]').evaluateAll((a) => a.map((e) => e.getAttribute('href')!))) enlaces.add(h);
  }
  for (const h of enlaces) expect((await request.get(h)).status(), h).toBe(200);
});

test('la portada y el camino se leen sin JavaScript', async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://localhost:4322' });
  const page = await contexto.newPage();
  await page.goto('/');
  await expect(page.locator('#camino li')).toHaveCount(8);
  await page.getByText('Cuando la dominas').click();
  await expect(page.locator('.v3')).toBeVisible();
  await expect(page.locator('.v1')).toBeHidden();
  await contexto.close();
});

for (const ruta of ['/', '/app/camino/']) {
  test(`${ruta} dice que el curso es de N5 y que el N4 llegará`, async ({ page }) => {
    await page.goto(ruta);
    await expect(page.getByText(/nivel N5/).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'El curso de N4 llegará próximamente' })).toBeVisible();
  });
}

test('la página 404 lleva de vuelta al camino', async ({ page }) => {
  await page.goto('/no-existe/');
  await page.getByRole('link', { name: 'Volver al camino' }).click();
  await expect(page).toHaveURL(/\/app\/camino\/$/);
  await expect(page.locator('aside a[aria-current=page]')).toContainText('Camino');
});

test('los ajustes se guardan y se aplican en otras páginas', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/app/ajustes/');
  await page.getByLabel('Oscuro').check();
  await page.getByLabel('Mostrar animaciones').uncheck();
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');
  await page.waitForTimeout(1500);
  await expect(page.locator('[data-mundo]')).not.toHaveAttribute('data-activo');
  await expect(page.locator('[data-isla=portada] img')).toBeVisible();
  await page.goto('/app/ajustes/');
  await expect(page.getByLabel('Oscuro')).toBeChecked();
  await page.getByLabel('Como el sistema').check();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
});

test('con el teclado se puede saltar al contenido', async ({ page }) => {
  await page.goto('/app/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.locator('main a').first()).toBeFocused();
});

test('las pestañas de la aplicación no se ofrecen a los buscadores', async ({ page }) => {
  await page.goto('/app/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await page.goto('/');
  await expect(page.locator('meta[name=robots]')).toHaveCount(0);
});

for (const ruta of ['/', '/app/', '/app/camino/', '/app/kana/', '/app/clasificacion/', '/no-existe/']) {
  test(`el 3D se enciende en ${ruta} y tapa las imágenes`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => { if (/no se ha podido|webgl.*error|shader/i.test(m.text())) errores.push(m.text()); });
    await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
    await page.goto(ruta);
    await expect(page.locator('[data-mundo][data-activo]')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-isla].lista img').first()).toBeHidden({ timeout: 20000 });
    expect(errores).toEqual([]);
  });
}

test('sin tarjeta gráfica se quedan las imágenes', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto('/');
  await page.waitForTimeout(1500);
  await expect(page.locator('[data-mundo]')).not.toHaveAttribute('data-activo');
  await expect(page.locator('[data-isla=portada] img')).toBeVisible();
});

test('las letras y las viñetas se animan, y elegir un paso detiene el avance', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
  await page.goto('/');
  await page.locator('.muestra').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-vitrina][data-activo]')).toBeAttached({ timeout: 20000 });
  await expect(page.locator('[data-figura=yo].lista')).toBeAttached({ timeout: 20000 });
  await expect(page.locator('#p2')).toBeChecked({ timeout: 12000 });
  await page.locator('label[for=p1]').click();
  await expect(page.locator('.muestra')).not.toHaveClass(/sola/);
  await expect(page.locator('[data-figura=yo]')).toHaveAttribute('data-paso', '0');
  await page.waitForTimeout(4800);
  await expect(page.locator('#p1')).toBeChecked();
  await page.locator('.vinetas').scrollIntoViewIfNeeded();
  await expect(page.locator('.vinetas .espera')).toHaveCount(0, { timeout: 12000 });
  await expect(page.locator('.habla .suena').first()).toBeAttached({ timeout: 8000 });
  expect(errores).toEqual([]);
});

test('con menos movimiento todo queda quieto y a la vista', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.vinetas').scrollIntoViewIfNeeded();
  await expect(page.locator('.espera, .anima, .sola')).toHaveCount(0);
  await expect(page.locator('[data-vitrina]')).not.toHaveAttribute('data-activo');
  await expect(page.locator('[data-figura=tia] img')).toBeVisible();
  await page.locator('label[for=p3]').click();
  await expect(page.locator('.v3 img')).toBeVisible();
});

test('el botón Menú de la portada abre el lateral y Escape lo cierra', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#cajon')).toBeHidden();
  await page.getByRole('button', { name: 'Menú' }).click();
  await expect(page.locator('#cajon')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('#cajon').analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#cajon')).toBeHidden();
  await page.getByRole('button', { name: 'Menú' }).click();
  await page.locator('#cajon').getByRole('link', { name: 'Kana' }).click();
  await expect(page).toHaveURL(/\/app\/kana\/$/);
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`los ejemplos de las pestañas responden (movimiento: ${reducedMotion})`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await page.emulateMedia({ reducedMotion });
    await page.goto('/app/kana/');
    await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
    await pulsar(page.getByRole('button', { name: /^き/ }));
    await expect(page.locator('[data-letra]')).toHaveText('き');
    await pulsar(page.getByText('Katakana', { exact: true }));
    // La letra de al lado también pasa a katakana, en 3D y en la fotografía
    const isla = page.locator('[data-isla=tab-kana]'), foto = isla.locator('img');
    await expect(isla).toHaveAttribute('data-gesto', 'kata');
    await expect(foto).toHaveAttribute('alt', 'Carácter ア en volumen');
    await expect.poll(() => foto.evaluate((e: HTMLImageElement) => e.src.endsWith('tab-kana-kata.webp') && e.naturalWidth)).toBe(800);
    await pulsar(page.getByText('Hiragana', { exact: true }));
    await expect(foto).toHaveAttribute('alt', 'Carácter あ en volumen');
    await pulsar(page.getByText('Katakana', { exact: true }));
    await expect(page.locator('.tabla')).toHaveClass(/kata/);
    await page.goto('/app/kanji/');
    await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
    await page.getByRole('radio', { name: /^山/ }).check({ force: true });
    await expect(page.getByRole('heading', { name: 'Montaña' })).toBeVisible();
    await page.goto('/app/vocabulario/');
    await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
    await page.getByRole('radio', { name: /estudiante/ }).check({ force: true });
    await pulsar(page.getByRole('button', { name: 'Ver el significado' }));
    await expect(page.locator('.naipe[data-pos="0"]')).toHaveClass(/vuelta/);
    await expect(page.locator('.naipe[data-pos="0"] h2')).toHaveText('estudiante');
    await page.goto('/app/clasificacion/');
    await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
    await pulsar(page.getByText('En total', { exact: true }));
    await expect(page.locator('.corre').first()).toContainText('Tanuki');
    await expect(page.locator('.corre').first()).toContainText('4260');
    await page.goto('/app/perfil/');
    await expect(page.locator('.telon')).toBeHidden({ timeout: 12000 });
    await expect(page.locator('.sello.puesto')).toHaveCount(0);
    await pulsar(page.getByRole('button', { name: /Parada 4/ }));
    await expect(page.locator('.sello.puesto')).toHaveCount(1);
    await expect(page.locator('.mision')).toContainText('La ciudad');
    expect(errores).toEqual([]);
  });
}

test('las pestañas se mueven solas y paran al tocarlas', async ({ page }) => {
  await page.goto('/app/vocabulario/');
  const lado = page.locator('.girar');
  await expect(lado).toHaveAttribute('aria-pressed', 'true', { timeout: 12000 });
  await pulsar(page.getByText('estudiante', { exact: true }).last());
  // «habla» va y viene con la voz: no dice qué carta está delante
  const cual = async () => (await page.locator('.naipe[data-pos="0"]').getAttribute('class'))!.replace(/ ?\bhabla\b/, ''), quedo = await cual();
  await page.waitForTimeout(3200);
  expect(await cual()).toBe(quedo);
});

// Inicio cambia con la hora: se comprueba en los cuatro momentos del día
for (const [hora, saludo] of [['08', 'Buenos días'], ['14', 'Buenas tardes'], ['19', 'Buenas tardes'], ['23', 'Buenas noches']]) {
  test(`Inicio a las ${hora} h saluda bien y se lee bien`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2027-03-10T${hora}:00:00`));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/app/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(saludo, { useInnerText: true });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('la meta de Inicio se completa y se deshace', async ({ page }) => {
  await page.goto('/app/');
  const meta = page.getByRole('button', { name: /Meta de hoy/ });
  await expect(meta).toContainText('6 de 10 min');
  await meta.click();
  await expect(meta).toHaveAttribute('aria-pressed', 'true');
  await expect(meta).toContainText('10 de 10 min');
  await meta.click();
  await expect(meta).toHaveAttribute('aria-pressed', 'false');
  await expect(meta).toContainText('6 de 10 min');
});

// Cuenta los sonidos y las voces que arrancan, sin tener que oírlos
const contarSonidos = () => { const w = window as unknown as { sonidos: number }, f = AudioBufferSourceNode.prototype.start; w.sonidos = 0; AudioBufferSourceNode.prototype.start = function (...a) { w.sonidos++; return f.apply(this, a as []); }; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!this.src.startsWith('blob:')) w.sonidos++; return p.call(this); }; };
const sonidos = () => (window as unknown as { sonidos: number }).sonidos;

test('los sonidos solo responden a la persona y se pueden apagar', async ({ page }) => {
  await page.addInitScript(contarSonidos);
  await page.goto('/app/kana/');
  await page.waitForTimeout(4500);
  expect(await page.evaluate(sonidos), 'los ejemplos que se mueven solos no suenan').toBe(0);
  await pulsar(page.getByRole('button', { name: /^き/ }));
  expect(await page.evaluate(sonidos)).toBe(1);
  const interruptor = page.getByRole('switch', { name: 'Sonido' });
  await interruptor.click();
  await expect(interruptor).toHaveAttribute('aria-checked', 'false');
  await pulsar(page.getByRole('button', { name: /^く/ }));
  expect(await page.evaluate(sonidos)).toBe(1);
  await page.reload();
  await expect(interruptor).toHaveAttribute('aria-checked', 'false');
});

test.describe('en el móvil', () => {
  test.use({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });

  test('la barra de abajo lleva a las secciones y «Más» abre el resto', async ({ page }) => {
    await page.goto('/app/');
    const barra = page.getByRole('navigation', { name: 'Secciones' });
    await expect(barra).toBeInViewport();
    await barra.getByRole('link', { name: 'Kana' }).tap();
    await expect(page).toHaveURL(/\/app\/kana\/$/);
    await expect(barra.getByRole('link', { name: 'Kana' })).toHaveAttribute('aria-current', 'page');
    await barra.getByRole('button', { name: 'Más' }).tap();
    await page.locator('#cajon').getByRole('link', { name: 'Kanji' }).tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kanji');
  });

  test('las teclas de kana tienen tamaño de dedo y el resultado se ve', async ({ page }) => {
    await page.goto('/app/kana/');
    const tecla = page.getByRole('button', { name: /^ぬ/ });
    await pulsar(tecla, true);
    const { width, height } = (await tecla.boundingBox())!;
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(43);
    await expect(page.locator('.detalle')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.detalle')).toContainText('se lee nu');
  });

  test('la barra de abajo no tapa el final de ninguna pantalla', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    for (const ruta of paginas.filter((r) => r.startsWith('/app/') && !r.includes('leccion'))) {
      await page.goto(ruta);
      const libre = await page.evaluate(() => {
        scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
        const abajo = [...document.querySelectorAll<HTMLElement>('main .flota, main p')].filter((e) => e.offsetHeight).map((e) => e.getBoundingClientRect().bottom);
        return document.querySelector('nav[aria-label=Secciones]')!.getBoundingClientRect().top - Math.max(...abajo);
      });
      expect(libre, ruta).toBeGreaterThan(30);
    }
  });

  test('el 3D de la portada se prepara solo, sin esperar a que alguien toque', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-mundo]')).toHaveAttribute('data-activo', '', { timeout: 20000 });
    await expect(page.locator('[data-isla=portada]')).toHaveClass(/lista/);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`las pantallas se leen bien y caben en 360 px (${colorScheme})`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      for (const ruta of paginas) {
        await page.goto(ruta);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${ruta} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), ruta).toBe(0);
      }
    });
  }
});

for (const width of [1440, 390]) for (const ruta of ['/', '/app/camino/', '/app/', '/app/perfil/']) {
  test(`los carteles de ${ruta} flotan a ${width} px y se quedan quietos con menos movimiento`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    // Mira 5 s de un vaivén de 9: en el peor momento ve el 60 % del recorrido más corto (14,4 px), unos 8,7 px. Parado daría 0
    const recorre = async (miradas = 26) => {
      const alturas = await page.locator('.flota').first().evaluate(async (e, n) => { const t: number[] = []; for (let i = 0; i < n; i++) { t.push(e.getBoundingClientRect().top + scrollY); await new Promise((r) => setTimeout(r, 200)); } return t; }, miradas);
      return Math.max(...alturas) - Math.min(...alturas);
    };
    await page.goto(ruta);
    expect(await recorre()).toBeGreaterThan(8);
    const cartel = page.locator('.flota').first();
    await cartel.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const caja = (await cartel.boundingBox())!;
    await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
    await page.waitForTimeout(600);
    expect(await recorre(), 'también con el ratón encima').toBeGreaterThan(8);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await recorre(8)).toBe(0);
  });
}

test('al volver atrás, los botones y lo que se ve coinciden', async ({ page }) => {
  await page.goto('/app/kana/');
  await pulsar(page.getByText('Katakana', { exact: true }));
  await page.goto('/app/ajustes/');
  await page.goBack();
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => document.querySelector<HTMLInputElement>('[value=kata]')!.checked === document.querySelector('.tabla')!.classList.contains('kata'))).toBe(true);
});

test('sin poder guardar nada, la web funciona igual', async ({ page }) => {
  await page.addInitScript(() => { for (const k of ['getItem', 'setItem'] as const) Storage.prototype[k] = () => { throw new Error('almacenamiento bloqueado'); }; });
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  for (const ruta of ['/', '/app/', '/app/kana/', '/app/ajustes/']) { await page.goto(ruta); await page.waitForTimeout(500); }
  await page.getByLabel('Oscuro').check();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');
  expect(errores).toEqual([]);
});

test('el sonido se apaga igual desde Ajustes y desde el menú', async ({ page }) => {
  await page.goto('/app/ajustes/');
  const casilla = page.getByLabel('Sonar al tocar las cosas'), interruptor = page.getByRole('switch', { name: 'Sonido' });
  await casilla.uncheck();
  await expect(interruptor).toHaveAttribute('aria-checked', 'false');
  await interruptor.click();
  await expect(casilla).toBeChecked();
  await casilla.uncheck();
  await page.reload();
  await expect(casilla).not.toBeChecked();
});

for (const width of [320, 667, 833, 915, 1024, 1216, 2560]) {
  test(`ninguna pantalla se sale por los lados a ${width} px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 700 });
    for (const ruta of paginas) {
      await page.goto(ruta);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), ruta).toBe(0);
    }
  });
}

for (const [nombre, width, height] of [['ordenador', 1440, 900], ['móvil', 428, 800], ['móvil estrecho', 320, 640], ['móvil tumbado', 844, 390]] as const) {
  test(`la barra de la portada se queda arriba y no tapa los títulos (${nombre})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const barra = page.locator('.cabecera');
    for (const id of ['camino', 'palabras', 'espanol']) {
      await page.evaluate((id) => { document.documentElement.style.scrollBehavior = 'auto'; location.hash = id; }, id);
      await expect.poll(() => barra.evaluate((b) => Math.round(b.getBoundingClientRect().top))).toBe(0);
      if (width > 832) await expect(barra.locator(`a[href$="#${id}"]`)).toHaveAttribute('aria-current', 'location');
      const hueco = await page.evaluate((id) => document.querySelector(`#${id} :is(h1, h2)`)!.getBoundingClientRect().top - document.querySelector('.cabecera')!.getBoundingClientRect().bottom, id);
      expect(hueco, `título de ${id}`).toBeGreaterThan(8);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('en móvil el lienzo va pegado a la página y siempre cubre la pantalla', async ({ browser }) => {
  const contexto = await browser.newContext({ viewport: { width: 428, height: 800 }, isMobile: true, hasTouch: true });
  const page = await contexto.newPage();
  await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
  await page.goto('/app/camino/');
  await expect(page.locator('[data-mundo][data-activo] > canvas')).toBeAttached({ timeout: 20000 });
  for (const y of [0, 700, 1900, 99999, 400]) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
    await expect.poll(() => page.evaluate(() => { const c = document.querySelector('[data-mundo] > canvas')!.getBoundingClientRect(), m = document.querySelector('[data-mundo]')!.getBoundingClientRect(); return c.top <= Math.max(0, m.top) + 1 && c.bottom >= Math.min(innerHeight, m.bottom) - 1; }), { timeout: 10000 }).toBe(true);
  }
  await contexto.close();
});

const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
for (const [nombre, opciones] of [['en su propio hilo', {}], ['dentro de la página, como en iPhone', { userAgent: SAFARI }]] as const) {
  test(`al cambiar de pestaña los modelos ya están puestos (3D ${nombre})`, async ({ browser }) => {
    const contexto = await browser.newContext(opciones), page = await contexto.newPage(), errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => { if (/no se ha podido|webgl.*error/i.test(m.text())) errores.push(m.text()); });
    await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
    await page.goto('/app/kana/');
    const mundo = page.locator('[data-mundo]'), menu = page.locator('nav').filter({ visible: true }).first();
    await expect(mundo).toHaveAttribute('data-activo', '', { timeout: 20000 });
    await page.evaluate(() => { (window as Window & { misma?: boolean }).misma = true; });
    for (const [enlace, titulo] of [['Perfil', 'Perfil'], ['Camino', 'El camino'], ['Kana', 'Kana'], ['Perfil', 'Perfil']]) {
      await menu.getByRole('link', { name: enlace }).click();
      await expect(page.locator('h1')).toHaveText(titulo);
      await expect(page.locator('[data-isla].lista').first()).toBeAttached({ timeout: 20000 });
      await expect(page.locator('canvas')).toHaveCount(1);
    }
    // La segunda vez no hay fundido: el modelo ya estaba hecho
    await expect(mundo).toHaveAttribute('data-ya', '');
    await page.goBack();
    await expect(page.locator('h1')).toHaveText('Kana');
    await expect(mundo).toHaveAttribute('data-ya', '');
    // Los ejemplos siguen respondiendo, y la web no se ha recargado
    await pulsar(page.locator('.ficha').nth(3));
    await expect(page.locator('.detalle')).toContainText('se lee e', { ignoreCase: true });
    expect(await page.evaluate(() => (window as Window & { misma?: boolean }).misma)).toBe(true);
    expect(errores).toEqual([]);
    await contexto.close();
  });
}

test('el tema, las animaciones y el sonido se conservan al cambiar de pestaña', async ({ page }) => {
  await page.goto('/app/ajustes/');
  await page.getByText('Oscuro').click();
  const html = page.locator('html'), menu = page.locator('nav').filter({ visible: true }).first(), sonido = page.locator('[data-sonido]').filter({ visible: true }).first();
  await expect(html).toHaveAttribute('data-tema', 'oscuro');
  for (const enlace of ['Kanji', 'Vocabulario', 'Clasificación']) { await menu.getByRole('link', { name: enlace }).click(); await expect(page.locator('h1')).toHaveText(enlace); await expect(html).toHaveAttribute('data-tema', 'oscuro'); }
  // Una pulsación, un cambio: los botones no se quedan con escuchas de pantallas anteriores
  const antes = await sonido.getAttribute('aria-checked');
  await sonido.click();
  await expect(sonido).toHaveAttribute('aria-checked', antes === 'true' ? 'false' : 'true');
  await menu.getByRole('link', { name: 'Ajustes' }).or(page.getByRole('link', { name: 'Ajustes' }).filter({ visible: true })).first().click();
  await expect(page.locator('h1')).toHaveText('Ajustes');
  await expect(page.locator('input[value=oscuro]')).toBeChecked();
});

test('Inicio saluda según la hora también al llegar desde otra pestaña', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-05-10T22:30:00'));
  await page.goto('/app/kana/');
  await page.locator('nav').filter({ visible: true }).first().getByRole('link', { name: 'Inicio' }).click();
  await expect(page.locator('.hoy')).toHaveAttribute('data-momento', 'noche');
  await expect(page.locator('h1')).toContainText('Buenas noches');
});

test('un enlace a una parada baja hasta ella sin recargar', async ({ page }) => {
  await page.goto('/');
  await pulsar(page.locator('#gustos .placa a'));
  await expect(page).toHaveURL(/\/app\/camino\/#gustos$/);
  await expect(page.locator('#gustos')).toBeInViewport();
});

test('la entrada se abre sola al cargar y no vuelve a salir al cambiar de pestaña', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
  await page.goto('/app/kana/', { waitUntil: 'commit' });
  await expect(page.locator('.telon')).toBeVisible();
  await expect(page.locator('.telon')).toHaveCount(0, { timeout: 12000 });
  await expect(page.locator('[data-mundo]')).toHaveAttribute('data-activo', '');
  await page.locator('nav').filter({ visible: true }).first().getByRole('link', { name: 'Perfil' }).click();
  await expect(page.locator('h1')).toHaveText('Perfil');
  await expect(page.locator('.telon')).toBeHidden();
});

test('la entrada se puede saltar, y se abre aunque el 3D no llegue nunca', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
  await page.route(/obrero/, () => {});
  await page.goto('/app/camino/');
  await expect(page.locator('.telon')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.telon')).toHaveCount(0, { timeout: 2000 });
  await page.reload();
  await expect(page.locator('.telon')).toHaveCount(0, { timeout: 12000 });
  await expect(page.locator('[data-isla=encuentros] img')).toBeVisible();
});

test('sin 3D o con menos movimiento no hay entrada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.telon')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => localStorage.setItem('kotomichi:3d', 'no'));
  await page.reload();
  await expect(page.locator('.telon')).toBeHidden();
});

test('en un iPhone, el 3D de la portada no deja huecos y salen todas las figuras', async ({ browser }) => {
  // Safari pinta el 3D en la propia página, por otro camino que el resto
  const contexto = await browser.newContext({ viewport: { width: 428, height: 745 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const page = await contexto.newPage();
  await page.addInitScript(() => localStorage.setItem('kotomichi:3d', 'si'));
  await page.goto('/');
  await expect(page.locator('.telon')).toHaveCount(0, { timeout: 12000 });
  const vitrina = page.locator('[data-vitrina]');
  await page.locator('#palabras').scrollIntoViewIfNeeded();
  await expect(vitrina).toHaveAttribute('data-activo', '', { timeout: 15000 });
  await expect(vitrina.locator('canvas')).toHaveCSS('position', 'absolute');
  // El contenido mide lo mismo que sus dos secciones: el lienzo no ocupa sitio
  expect(await vitrina.evaluate((v) => v.clientHeight - [...v.querySelectorAll('section')].reduce((s, x) => s + x.offsetHeight, 0))).toBe(0);
  for (const f of ['yo', 'tia', 'abuela', 'sara', 'puente', 'palillos']) {
    const figura = page.locator(`[data-figura=${f}]`);
    await figura.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(figura).toHaveClass(/lista/, { timeout: 10000 });
    await expect(figura).toHaveAttribute('data-dentro', '');
  }
  await contexto.close();
});
