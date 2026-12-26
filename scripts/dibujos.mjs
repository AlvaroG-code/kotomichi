// Fotografía los dibujos de las lecciones y la meta. Necesita la web abierta con npm run dev. Uso: node scripts/dibujos.mjs [nombre…]
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const salida = join(import.meta.dirname, '../public/dibujos');
await mkdir(salida, { recursive: true });
const navegador = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu'] });
const pagina = await navegador.newPage();
await pagina.goto('http://localhost:4321/creditos/');
const todos = await pagina.evaluate(async () => Object.keys((await import('/src/camino/mundo/dibujos.ts')).DIBUJOS)), pedidos = process.argv.slice(2);
let total = 0;
for (const cual of pedidos.length ? pedidos : todos) {
  const url = await pagina.evaluate(async (c) => (await import('/src/camino/mundo/dibujos.ts')).dibujar(c, c.startsWith('meta') ? 960 : undefined), cual);
  total += (await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(cual.startsWith('meta') ? 640 : 320).webp({ quality: 84, effort: 6 }).toFile(join(salida, `${cual}.webp`))).size;
}
console.log(`public/dibujos: ${pedidos.length || todos.length} imágenes, ${(total / 1024).toFixed(0)} KB en total`);
await navegador.close();
