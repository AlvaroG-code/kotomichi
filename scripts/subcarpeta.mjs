/**
 * Adapta la web ya compilada para vivir en una subcarpeta, como en GitHub Pages:
 *   node scripts/subcarpeta.mjs /kotomichi
 * Con dominio propio no hace falta.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = '/' + (process.argv[2] ?? '').replace(/^\/|\/$/g, ''), dist = new URL('../dist/', import.meta.url);
if (!/^\/[\w-]+$/.test(base)) throw new Error('Falta la subcarpeta. Ejemplo: node scripts/subcarpeta.mjs /kotomichi');

const carpetas = (await readdir(dist, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const sueltos = (await readdir(dist, { withFileTypes: true })).filter((d) => d.isFile() && !d.name.endsWith('.html')).map((d) => d.name.replace(/\./g, '\\.'));
// Rutas que empiezan por «/» y apuntan a algo que existe en la web
const ruta = new RegExp(`(["'\`(;,\\s])/(?=(?:${carpetas.join('|')})/|(?:${sueltos.join('|')})["'\`)&\\s])`, 'g');
const sitio = process.env.SITE_URL?.replace(/\/$/, '');

let cambiados = 0;
for (const f of await readdir(dist, { recursive: true })) {
  if (!/\.(html|css|js|xml|txt)$/.test(f)) continue;
  const donde = join(fileURLToPath(dist), f), antes = await readFile(donde, 'utf8');
  if (antes.includes(`"${base}/`)) throw new Error('Esta compilación ya estaba adaptada. Vuelve a compilar antes.');
  let texto = antes.replace(ruta, `$1${base}/`).replace(/href="\/(?=["#])/g, `href="${base}/`);
  // Vite precarga los módulos sumando la raíz a su nombre
  if (texto.includes('modulepreload')) texto = texto.replace(/return\s*([`"'])\/\1\s*\+/, `return $1${base}/$1+`);
  if (sitio) texto = texto.replaceAll(`${sitio}/`, `${sitio}${base}/`);
  if (texto !== antes) { await writeFile(donde, texto); cambiados++; }
}
console.log(`Adaptados ${cambiados} archivos a ${base}/`);
