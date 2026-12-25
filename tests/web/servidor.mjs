// Sirve la web compilada con las cuentas abiertas (npm run build:pruebas). Astro solo deja un «preview» a la vez.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };
createServer(async (q, r) => {
  let ruta = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (/[\\/]$/.test(ruta)) ruta += 'index.html';
  try { const f = await readFile(join('dist-cuentas', ruta)); r.writeHead(200, { 'content-type': TIPOS[extname(ruta)] ?? 'application/octet-stream' }).end(f); } catch { r.writeHead(404).end('no está'); }
}).listen(4323);
