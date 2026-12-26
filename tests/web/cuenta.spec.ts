/** Las cuentas, con un Supabase simulado. Las reglas de la base de datos se prueban aparte, en tests/unidad/seguridad.test.ts */
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://localhost:4323' });
const ID = '00000000-0000-4000-8000-00000000000a';
const usuario = { id: ID, aud: 'authenticated', role: 'authenticated', email: 'sara@ejemplo.test', app_metadata: {}, user_metadata: {}, created_at: '2026-12-25T00:00:00Z' };
const ficha = () => `${btoa('{"alg":"HS256","typ":"JWT"}')}.${btoa(JSON.stringify({ sub: ID, exp: 4102444800, role: 'authenticated' }))}.ZmlybWE`.replace(/=/g, '');
const sesion = () => ({ access_token: ficha(), refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, user: usuario });

/** Contesta como Supabase y apunta lo que se le pide. */
async function simular(page: Page, { dentro = true, fallo = '' } = {}) {
  const pedido: { que: string; datos: unknown }[] = [], errores: string[] = [];
  const perfil: Record<string, unknown> = { alias: null, avatar: 'gato', visible: false, invitado_importado: null };
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => { if (/Content.Security.Policy/i.test(m.text())) errores.push(m.text()); });
  await page.route('https://prueba.supabase.co/**', async (r) => {
    const q = r.request(), url = new URL(q.url()), que = `${q.method()} ${url.pathname}`, cabeceras = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cabeceras });
    const datos = q.postData() ? q.postDataJSON() : Object.fromEntries(url.searchParams), json = (body: unknown, status = 200) => r.fulfill({ status, headers: cabeceras, json: body });
    pedido.push({ que, datos });
    if (que === 'GET /auth/v1/authorize') return r.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(`${url.searchParams.get('redirect_to')}?code=abc`)})</script>` });
    if (que === 'POST /auth/v1/otp') return json({});
    if (que === 'POST /auth/v1/token') return json(sesion());
    if (que === 'PATCH /rest/v1/profiles') { if (fallo) return json({ code: fallo, message: 'no' }, 409); return json(Object.assign(perfil, datos)); }
    if (que === 'GET /rest/v1/profiles') return json(q.headers().accept?.includes('pgrst.object') ? perfil : [perfil]);
    if (que.endsWith('/importar_invitado')) { perfil.invitado_importado = 'ya'; return json({ importado: true }); }
    if (que.endsWith('/mis_datos')) return json({ cuenta: { correo: usuario.email } });
    if (/lesson_progress|item_state/.test(que)) return json([]);
    return r.fulfill({ status: 204, headers: cabeceras });
  });
  await page.addInitScript(([s]) => { localStorage.setItem('kotomichi:3d', 'no'); if (s && !sessionStorage.getItem('puesta')) { sessionStorage.setItem('puesta', '1'); localStorage.setItem('kotomichi:sesion', s); } }, [dentro ? JSON.stringify(sesion()) : '']);
  return { pedido, errores };
}

test('entrar con Google: pide la edad, va, vuelve y enseña el perfil', async ({ page }) => {
  const { pedido, errores } = await simular(page, { dentro: false });
  await page.goto('/app/cuenta/');
  await page.getByRole('button', { name: 'Seguir con Google' }).click();
  await expect(page.getByRole('status')).toContainText('Marca la casilla');
  expect(pedido).toEqual([]);
  await page.getByRole('checkbox', { name: /Tengo 14 años/ }).check();
  await page.getByRole('button', { name: 'Seguir con Google' }).click();
  await expect(page.getByRole('heading', { name: 'Tu perfil' })).toBeVisible();
  await expect(page.getByText('sara@ejemplo.test')).toBeVisible();
  expect(pedido.find((p) => p.que === 'GET /auth/v1/authorize')!.datos).toMatchObject({ provider: 'google', redirect_to: 'http://localhost:4323/app/cuenta/', code_challenge_method: 's256' });
  // El código de entrada no se queda en la dirección
  await expect(page).toHaveURL('http://localhost:4323/app/cuenta/');
  expect(errores).toEqual([]);
});

test('entrar con un enlace al correo, y aviso si se cancela', async ({ page }) => {
  const { pedido } = await simular(page, { dentro: false });
  await page.goto('/app/cuenta/?error=access_denied&error_description=x');
  await expect(page.getByRole('status')).toContainText('No se ha podido entrar');
  await page.getByRole('checkbox', { name: /Tengo 14 años/ }).check();
  await page.getByLabel('O recibe un enlace en tu correo').fill('sara@ejemplo.test');
  await page.getByRole('button', { name: 'Enviar enlace' }).click();
  await expect(page.getByRole('status')).toContainText('Te hemos enviado un enlace');
  expect(pedido.find((p) => p.que === 'POST /auth/v1/otp')!.datos).toMatchObject({ email: 'sara@ejemplo.test' });
});

test('guardar el perfil: sin alias no se sale en la clasificación', async ({ page }) => {
  const { pedido } = await simular(page);
  await page.goto('/app/cuenta/');
  await page.getByRole('checkbox', { name: /clasificación/ }).check();
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await expect(page.getByRole('status')).toContainText('necesitas un alias');
  await page.getByRole('textbox', { name: 'Alias' }).fill('Netsuko');
  await page.getByRole('radio', { name: 'Luna' }).check({ force: true });
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await expect(page.getByRole('status')).toHaveText('Perfil guardado.');
  expect(pedido.at(-1)).toMatchObject({ que: 'PATCH /rest/v1/profiles', datos: { alias: 'Netsuko', visible: true, avatar: 'luna' } });
});

test('un alias repetido se explica', async ({ page }) => {
  await simular(page, { fallo: '23505' });
  await page.goto('/app/cuenta/');
  await page.getByRole('textbox', { name: 'Alias' }).fill('Netsuko');
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await expect(page.getByRole('status')).toContainText('ya lo tiene otra persona');
});

test('el progreso de invitado pasa a la cuenta y deja de estar en el navegador', async ({ page }) => {
  const { pedido } = await simular(page);
  await page.addInitScript(() => { if (!sessionStorage.getItem('p')) { sessionStorage.setItem('p', '1'); localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: [{ leccion: '1.1', estado: 'hecha', mejor: 90 }], items: [] })); } });
  await page.goto('/app/cuenta/');
  await expect(page.locator('[data-hay]')).toHaveText('1 lección y 0 repasos');
  await page.getByRole('button', { name: 'Pasarlo a mi cuenta' }).click();
  await expect(page.getByRole('status')).toHaveText('Tu progreso ya está en tu cuenta.');
  // Después de guardarlo se vuelve a leer, así que no es la última petición
  expect(pedido.find((p) => p.que.startsWith('POST /rest/v1/rpc/'))!.datos).toEqual({ datos: { lecciones: [{ leccion: '1.1', estado: 'hecha', mejor: 90 }], items: [] } });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tu perfil' })).toBeVisible();
  await expect(page.locator('[data-invitado]')).toBeHidden();
});

test('descargar los datos, salir y borrar la cuenta', async ({ page }) => {
  const { pedido, errores } = await simular(page);
  await page.goto('/app/cuenta/');
  const bajada = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar mis datos' }).click();
  expect(await readFile(await (await bajada).path(), 'utf8')).toContain('sara@ejemplo.test');
  await page.getByText('Borrar mi cuenta').first().click();
  await page.getByRole('button', { name: 'Borrar mi cuenta' }).click();
  await expect(page.getByRole('status')).toContainText('Escribe BORRAR');
  expect(pedido.some((p) => p.que.endsWith('borrar_cuenta'))).toBe(false);
  await page.getByLabel('Escribe BORRAR').fill('borrar');
  await page.getByRole('button', { name: 'Borrar mi cuenta' }).click();
  await expect(page.getByRole('status')).toContainText('se han borrado');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión o crear una cuenta' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('kotomichi:sesion'))).toBeNull();
  expect(errores).toEqual([]);
});

for (const dentro of [false, true]) for (const colorScheme of ['light', 'dark'] as const) {
  test(`cuenta ${dentro ? 'abierta' : 'sin entrar'} en ${colorScheme}: accesible y sin desbordes`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const { errores } = await simular(page, { dentro });
    for (const ruta of ['/app/cuenta/', '/privacidad/']) {
      await page.goto(ruta);
      if (ruta === '/app/cuenta/') await expect(page.getByRole('heading', { name: dentro ? 'Tu perfil' : 'Iniciar sesión o crear una cuenta' })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
      for (const width of [1920, 1024, 390, 320]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${ruta} a ${width}`).toBe(0);
      }
    }
    expect(errores).toEqual([]);
  });
}

test('llegar desde otra pestaña, sin recargar, también funciona', async ({ page }) => {
  await simular(page);
  await page.goto('/app/ajustes/');
  await page.getByRole('link', { name: 'Mi cuenta' }).filter({ visible: true }).click();
  await expect(page.getByRole('heading', { name: 'Tu perfil' })).toBeVisible();
});

for (const [ruta, zona] of [['/', ''], ['/app/perfil/', '.texto']] as const) {
  test(`el botón Iniciar sesión de ${ruta} se ve, cabe y lleva a la cuenta`, async ({ page }) => {
    const { errores } = await simular(page, { dentro: false });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ruta);
    const boton = page.locator(`${zona || '.lema'} [data-entrar]`);
    for (const width of [1920, 1060, 1024, 840, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(boton).toHaveText('Iniciar sesión');
      await expect(boton).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `a ${width}`).toBe(0);
    }
    const { violations } = await new AxeBuilder({ page }).include(`${zona || '.lema'} [data-entrar]`).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    await boton.click();
    await expect(page.getByRole('heading', { name: 'Iniciar sesión o crear una cuenta' })).toBeVisible();
    expect(errores).toEqual([]);
  });
}

test('con la sesión abierta, el botón pone «Mi cuenta»', async ({ page }) => {
  await simular(page);
  for (const [ruta, zona] of [['/', '.cabecera'], ['/', '.lema'], ['/', '.salida'], ['/app/perfil/', '.texto']]) { await page.goto(ruta); await expect(page.locator(`${zona} [data-entrar]`)).toHaveText('Mi cuenta'); }
});

test('en un dispositivo nuevo, Inicio enseña la lección que toca según la cuenta', async ({ page }) => {
  const { errores } = await simular(page);
  await page.route('https://prueba.supabase.co/rest/v1/lesson_progress**', (r) => r.fulfill({ headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, json: ['1.1', '1.2'].map((leccion) => ({ leccion, estado: 'hecha', mejor: 90 })) }));
  await page.goto('/app/');
  await expect(page.locator('[data-hoy] [data-id]')).toHaveText('1.3');
  await expect(page.locator('[data-hoy] [data-toca]')).toHaveAttribute('href', /\/app\/leccion\/1-3\/$/);
  expect(errores).toEqual([]);
});

test('el repaso se envía respuesta a respuesta, y luego manda lo que diga la cuenta', async ({ page }) => {
  const { pedido } = await simular(page), fila = { user_id: ID, tipo: 'kana', item: 'あ', estado: 1, dias_acierto: 1, fallos: 0, memoria: 2.31, proxima: '2027-01-10', actualizado: 'x' };
  await page.clock.install({ time: new Date('2027-01-10T10:00:00') });
  // Primero, una base de datos sin las columnas nuevas; al guardar, ya las tiene
  let guardada = false;
  await page.route('https://prueba.supabase.co/rest/v1/item_state**', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: [guardada ? { ...fila, estado: 1, dias_acierto: 2, memoria: 7.77, proxima: '2027-01-13', ultimo: '2027-01-10', fallado: null, dificultad: 2.1, de_oido: true, del_espanol: false } : fila] })));
  await page.goto('/app/repaso/');
  await expect(page.locator('[data-cuantas]').first()).toHaveText('1');
  await page.getByRole('button', { name: 'Empezar' }).click();
  guardada = true;
  await page.locator('[data-ejercicios] .tecla[data-valor="あ"]').click(); await page.getByRole('button', { name: 'Seguir' }).click();
  await expect.poll(() => pedido.find((p) => p.que.endsWith('/guardar_avance'))?.datos).toEqual({ datos: { lecciones: [], items: [{ tipo: 'kana', item: 'あ', aciertos: 1, fallos: 0, dia: '2027-01-10', modo: 'oido' }] } });
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('kotomichi:progreso')!).items[0].memoria)).toBe(7.77);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kotomichi:pendiente')!).items)).toEqual([]);
});
