/**
 * Política de contenidos (CSP): la web solo puede ejecutar sus propios guiones y hablar con su base de datos.
 * Va dentro de cada página porque GitHub Pages no deja poner cabeceras. Se ejecuta al final, con las páginas ya terminadas:
 *   node scripts/politica.mjs [carpeta] [modo]
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadEnv } from 'vite';

const dist = process.argv[2] ?? 'dist', datos = loadEnv(process.argv[3] ?? 'production', process.cwd(), 'PUBLIC_').PUBLIC_SUPABASE_URL;
const paginas = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => join(dist, f));
const textos = await Promise.all(paginas.map(async (f) => (await readFile(f, 'utf8')).replace(/<meta http-equiv="content-security-policy"[^>]*>/, '')));
// Se cambia de pantalla sin recargar, así que cada página admite los guiones de todas
const huellas = new Set(textos.flatMap((t) => [...t.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)));
const politica = [
  "default-src 'self'", `script-src 'self' ${[...huellas].sort().join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' blob:",
  `connect-src 'self'${datos ? ` ${new URL(datos).origin}` : ''}`, "worker-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
].join('; ');
await Promise.all(paginas.map((f, i) => {
  const t = textos[i].replace(/<meta charset="utf-8"[^>]*>/i, (m) => `${m}<meta http-equiv="content-security-policy" content="${politica}">`);
  if (!t.includes('content-security-policy')) throw new Error(`${f}: no se ha podido poner la política`);
  return writeFile(f, t);
}));
console.log(`Política puesta en ${paginas.length} páginas, con ${huellas.size} guiones admitidos`);
