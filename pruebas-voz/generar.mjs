// Genera las 10 frases de prueba con Google Cloud Text-to-Speech.
// Uso:  node pruebas-voz/generar.mjs            (solo muestra lo que haría)
//       node pruebas-voz/generar.mjs --generar  (crea los audios)
// La sesión la abres tú con: gcloud auth application-default login
// El token se pide a gcloud en el momento y no se guarda en ningún archivo.
import { execSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const VOCES = {
  ja: ['ja-JP-Neural2-B', 'ja-JP-Neural2-C'],
  es: ['es-ES-Neural2-A', 'es-ES-Neural2-F'],
};
const IDIOMA = { ja: 'ja-JP', es: 'es-ES' };
const base = new URL('.', import.meta.url);

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function aSsml(frase) {
  const texto = escapar(frase.texto);
  const cuerpo = frase.yomi
    ? `<phoneme alphabet="yomigana" ph="${escapar(frase.yomi)}">${texto}</phoneme>`
    : texto;
  return `<speak>${cuerpo}</speak>`;
}

const { frases } = JSON.parse(await readFile(new URL('frases.json', base), 'utf8'));
const trabajos = frases.flatMap((f) => VOCES[f.idioma].map((voz) => ({ f, voz, ssml: aSsml(f) })));
const caracteres = trabajos.reduce((n, t) => n + t.ssml.length, 0);
console.log(`${trabajos.length} audios, ${caracteres} caracteres contando las etiquetas.`);

if (!process.argv.includes('--generar')) {
  trabajos.forEach((t) => console.log(`${t.f.id}  ${t.voz}  ${t.ssml}`));
  console.log('Simulación: no se ha enviado nada. Añade --generar para crear los audios.');
} else {
  const leer = (orden) => execSync(orden, { encoding: 'utf8' }).trim();
  const token = leer('gcloud auth application-default print-access-token');
  const proyecto = leer('gcloud config get-value project');
  await mkdir(new URL('audio/', base), { recursive: true });
  for (const { f, voz, ssml } of trabajos) {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'x-goog-user-project': proyecto,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: { ssml },
        voice: { languageCode: IDIOMA[f.idioma], name: voz },
        audioConfig: { audioEncoding: 'MP3' },
      }),
    });
    if (!r.ok) throw new Error(`${f.id} con ${voz}: ${r.status} ${await r.text()}`);
    const { audioContent } = await r.json();
    await writeFile(new URL(`audio/${f.id}_${voz}.mp3`, base), Buffer.from(audioContent, 'base64'));
    console.log(`Creado ${f.id} con ${voz}`);
  }
}
