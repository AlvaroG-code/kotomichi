// Crea los iconos a partir del logo. Uso: npm run imagenes
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const raiz = join(import.meta.dirname, '..');
const icono = await readFile(join(raiz, 'public/favicon.svg'));
const pleno = Buffer.from(icono.toString().replace(' rx="16"', ''));

await sharp(pleno, { density: 300 }).resize(180).png().toFile(join(raiz, 'public/icono-180.png'));
await sharp(pleno, { density: 600 }).resize(512).png().toFile(join(raiz, 'public/icono-512.png'));

// favicon.ico con un PNG de 32 píxeles dentro, para navegadores antiguos
const png = await sharp(icono, { density: 300 }).resize(32).png().toBuffer();
const cab = Buffer.alloc(22);
cab.writeUInt16LE(1, 2); cab.writeUInt16LE(1, 4);
cab[6] = 32; cab[7] = 32;
cab.writeUInt16LE(1, 10); cab.writeUInt16LE(32, 12);
cab.writeUInt32LE(png.length, 14); cab.writeUInt32LE(22, 18);
await writeFile(join(raiz, 'public/favicon.ico'), Buffer.concat([cab, png]));
console.log('Iconos creados');
