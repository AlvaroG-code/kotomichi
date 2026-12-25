// Recorta las letras japonesas para que pesen poco: solo deja los caracteres
// que usa la web, más todo el kana. Se ejecuta con: npm run letras
// La prueba tests/unidad/letras.test.ts avisa si falta alguno.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import subsetFont from 'subset-font';

const raiz = join(import.meta.dirname, '..');
const paquetes = join(raiz, 'node_modules/@expo-google-fonts');
const salida = join(raiz, 'public/letras');

const LETRAS = {
  'shippori-600': 'shippori-mincho/600SemiBold/ShipporiMincho_600SemiBold.ttf',
  'zen-400': 'zen-kaku-gothic-new/400Regular/ZenKakuGothicNew_400Regular.ttf',
  'zen-700': 'zen-kaku-gothic-new/700Bold/ZenKakuGothicNew_700Bold.ttf',
  'dela-400': 'dela-gothic-one/400Regular/DelaGothicOne_400Regular.ttf',
  'klee-600': 'klee-one/600SemiBold/KleeOne_600SemiBold.ttf',
};

const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');

export async function caracteresUsados() {
  const archivos = await readdir(join(raiz, 'src'), { recursive: true });
  const textos = await Promise.all(
    archivos.filter((f) => /\.(astro|ts|tsx|css|md|json|ya?ml)$/.test(f)).map((f) => readFile(join(raiz, 'src', f), 'utf8')),
  );
  const base = rango(0x20, 0x7e) + rango(0xa0, 0xff) + rango(0x3041, 0x3096) + rango(0x30a1, 0x30fc) + '、。「」・〜ー–—…“”‘’€';
  return [...new Set(base + textos.join(''))].filter((c) => c >= ' ').sort().join('');
}

if (process.argv[1] === import.meta.filename) {
  const texto = await caracteresUsados();
  await mkdir(salida, { recursive: true });
  await Promise.all(
    Object.entries(LETRAS).map(async ([nombre, ruta]) => {
      const recorte = await subsetFont(await readFile(join(paquetes, ruta)), texto, {
        targetFormat: 'woff2',
        // Sin esto, Klee One arrastra cientos de formas alternativas. Shippori y Dela sí las necesitan para el texto vertical.
        noLayoutClosure: !/^(shippori|dela)/.test(nombre),
      });
      await writeFile(join(salida, `${nombre}.woff2`), recorte);
      console.log(`${nombre}: ${(recorte.length / 1024).toFixed(0)} KB`);
    }),
  );
  await writeFile(join(raiz, 'scripts/caracteres.txt'), texto);
}
