import { expect, test } from '@playwright/test';

// Va aparte porque el micrófono falso obliga a abrir otro navegador
test.use({ launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }, permissions: ['microphone'] });
test('se puede oír la propia voz y no sale del navegador', async ({ page }) => {
  const fuera: string[] = []; page.on('request', (r) => { if (r.method() !== 'GET') fuera.push(r.url()); });
  await page.addInitScript(() => localStorage.setItem('kotomichi:progreso', JSON.stringify({ lecciones: [{ leccion: '1.10', estado: 'hecha', mejor: 1 }], items: [] })));
  await page.goto('/app/leccion/1-11/');
  const paso = await page.locator('.lamina').evaluateAll((l) => l.findIndex((x) => (x as HTMLElement).dataset.tipo === 'hablar'));
  await page.goto(`/app/leccion/1-11/#paso-${paso + 1}`); await page.reload();
  await expect(page.locator('.lec')).toHaveClass(/activa/);
  await page.getByRole('button', { name: 'Grabarme' }).click(); await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'Parar' }).click();
  const audio = page.locator('.graba audio'); await expect(audio).toBeVisible();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.readyState)).toBeGreaterThan(0);
  expect(fuera).toEqual([]);
});
