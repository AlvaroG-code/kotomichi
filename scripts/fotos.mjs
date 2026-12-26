// Fotografía las islas en 3D para la versión sin 3D. Necesita la web abierta con npm run dev.
// Uso: npm run fotos            (todas, y la imagen para compartir)      npm run fotos -- gustos compras   (solo esas)
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const raiz = join(import.meta.dirname, '..');
const ISLAS = { portada: [1100, 0], encuentros: [640, 0], compras: [640, 0], 'cada-dia': [640, 0.2], 'la-ciudad': [640, 0.5], gustos: [640, 0.8], conectar: [640, 1], 'hablar-natural': [640, 1], 'el-paso': [640, 0.4],
  tia: [599, 0], abuela: [599, 0], sara: [599, 0], puente: [598, 0], palillos: [598, 0], 'yo-kana': [900, 0], 'yo-lectura': [900, 0], 'yo-kanji': [900, 0], perdido: [700, 0], inicio: [1000, 0], 'inicio-noche': [1000, 1],
  'tab-kana': [800, 0], 'tab-kana-kata': [800, 0], 'tab-kanji': [800, 0], 'tab-vocabulario': [800, 0], 'tab-clasificacion': [800, 0], 'tab-perfil': [800, 0] };
const pedidas = process.argv.slice(2);
const salida = join(raiz, 'public/islas');
await mkdir(salida, { recursive: true });

const navegador = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu'] });
const pagina = await navegador.newPage();
pagina.on('console', (m) => m.type() !== 'debug' && console.log(m.text()));
await pagina.goto('http://localhost:4321/creditos/');
for (const [id, [lado, noche]] of Object.entries(ISLAS)) {
  if (pedidas.length && !pedidas.includes(id)) continue;
  const url = await pagina.evaluate(async ([id, lado, noche, gesto]) => {
    const { fotografiar } = await import('/src/camino/mundo/escena.ts');
    return fotografiar(id, lado, noche, /^(yo|tab)-/.test(id) ? -0.25 : 0.1, gesto);
  }, [id.replace(/-(noche|kata)$/, ''), lado, noche, id.endsWith('-kata') ? 'kata' : undefined]);
  let datos = Buffer.from(url.split(',')[1], 'base64');
  // Las figuras sueltas se recortan a su contorno; las islas conservan el hueco que ocupan en 3D
  if (lado < 600 || lado === 900) datos = await sharp(datos).trim().webp({ quality: 88 }).toBuffer();
  await writeFile(join(salida, `${id}.webp`), datos);
  if (id === 'portada') for (const w of [600, 760]) await sharp(datos).resize(w).webp({ quality: 80, effort: 6 }).toFile(join(salida, `portada-${w}.webp`));
  console.log(`  ${id}.webp: ${(datos.length / 1024).toFixed(0)} KB`);
}
if (!pedidas.length || pedidas.includes('compartir')) {
  // Imagen para compartir en redes: la propia portada, sin menú ni botón
  await pagina.addInitScript(() => localStorage.setItem('kotomichi:3d', 'no'));
  await pagina.setViewportSize({ width: 1200, height: 630 });
  await pagina.goto('http://localhost:4321/');
  await pagina.addStyleTag({ content: 'astro-dev-toolbar, .cabecera nav, .abrir, .lema .boton, .cielo i:not(.dia), #camino { display: none !important } .mundo { --alto-portada: 630px !important } .escenario { width: 530px !important } h1 { font-size: 58px !important }' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.waitForTimeout(500);
  await pagina.screenshot({ path: join(raiz, 'public/compartir.png') });
  console.log('  compartir.png');
}
await navegador.close();
