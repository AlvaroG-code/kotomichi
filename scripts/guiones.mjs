// Saca los guiones de los vídeos y las frases que se grabarán, para revisarlos antes de generar ninguna voz. Uso: npm run guiones
import { writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const vite = await createServer({ logLevel: 'error', server: { middlewareMode: true }, appType: 'custom', configFile: false, cacheDir: 'node_modules/.cache/guiones' });
const { SECCION1, TEMAS1 } = await vite.ssrLoadModule('/src/data/curso/seccion1.ts'), { EXTRAS1 } = await vite.ssrLoadModule('/src/data/curso/extras1.ts'), { duraPlano } = await vite.ssrLoadModule('/src/data/curso/repartir.ts'), { PALABRAS } = await vite.ssrLoadModule('/src/data/curso/palabras.ts');
const { limpio, piezas, golpes } = await vite.ssrLoadModule('/src/lib/japones.ts'), { NOMBRES } = await vite.ssrLoadModule('/src/data/curso/validar.ts');
const lee = (ja) => piezas(ja).map((p) => golpes(p).map((g) => g.ro).join('')).join(' ');
const frases = new Set(), t = [];
const di = (ja) => { frases.add(limpio(ja)); return `${limpio(ja)} _(${lee(ja)})_`; };
const con = (x) => SECCION1.find((l) => l.tema === x.t.id && l[x.k] === x.t[x.k])?.id;
for (const m of TEMAS1) {
  const suyas = SECCION1.filter((l) => l.tema === m.id), en = (k) => `(lección ${con({ t: m, k })})`, seg = Math.round(m.video.planos.reduce((a, p) => a + duraPlano(p.voz.length, !!p.ja), 0) / 1000);
  t.push(`## Tema ${m.id}. ${m.nombre}`, '', '| Lección | Trata de | Kana | Palabras nuevas | Minutos |', '|---|---|---|---|---|', ...suyas.map((l) => `| ${l.id} ${limpio(l.titulo)} | ${l.nombre} | ${l.kana.join(' ')} | ${l.palabras.map((p) => `${p} (${PALABRAS.find((x) => x.ja === p).es})`).join(', ')} | ${l.minutos} |`), '',
    ...m.escenas.flatMap((e) => [`**Escena (lección ${suyas.find((l) => l.escena === e).id}).** ${e.cuenta}`, '', ...e.lineas.map((x) => `- **${NOMBRES[x.quien]}:** ${di(x.ja)} ${x.es}`), '']),
    `**Vídeo: ${m.video.titulo}** ${en('video')}, unos ${seg} segundos`, '', '| | Dice la voz en español | Se ve en japonés |', '|---|---|---|', ...m.video.planos.map((p, i) => `| ${i + 1} | ${p.voz} | ${p.ja ? `${di(p.ja)}<br>${p.es}` : ''} |`), '',
    `**Ejemplos** ${en('ejemplos')}`, '', ...m.ejemplos.map((x) => `- ${di(x.ja)} ${x.es}`), '', `**Comparación** ${en('compara')}**.** ${m.compara.texto}`, '', `**Tropiezos** ${en('errores')}`, '', ...m.errores.map((e) => `- No: ${limpio(e.mal)}. Sí: ${limpio(e.bien)}. ${e.porque}`), '', `**Para decir en voz alta** ${en('hablar')}**.** ${m.hablar.pide}`, '', ...m.hablar.modelo.map((x) => `- ${di(x.ja)} ${x.es}`), '', `**Cultura: ${m.cultura.titulo}** ${en('cultura')}**.** ${m.cultura.texto}`, '');
  const reglas = suyas.filter((l) => l.gramatica), charlas = suyas.flatMap((l) => l.practica.filter((e) => e.t === 'charla').map((e) => ({ l, e })));
  for (const { id, gramatica: g } of reglas) t.push(`**Gramática (lección ${id}): ${limpio(g.nombre)}**`, '', ...g.explica.map(limpio), '', `- ${di(g.ja)} ${g.es}`, ...g.ejemplos.map((x) => `- ${di(x.ja)} ${x.es}`), `- No: ${limpio(g.ojo.mal)}. Sí: ${limpio(g.ojo.bien)}. ${limpio(g.ojo.porque)}`, '');
  for (const { l, e } of charlas) t.push(`**Conversación (lección ${l.id}).** ${limpio(e.pide)}`, '', ...e.turnos.flatMap((x) => [x.ja ? `- **${NOMBRES[e.con]}:** ${di(x.ja)} ${x.es ?? ''}` : '', `- **Tú:** ${di(x.opciones[0])}`]).filter(Boolean), '');
  for (const x of EXTRAS1.filter((e) => e.tema === m.id)) t.push(`### Extra. ${x.nombre}`, '', ...(x.fichas?.lista ?? []).map((q) => `- ${di(q.ja)} ${q.es}${q.nota ? `. ${q.nota}` : ''}`), '', ...(x.cultura ? [x.cultura.texto, ''] : []));
}
for (const p of PALABRAS) frases.add(p.ja);
const voz = TEMAS1.flatMap((l) => l.video.planos.map((p) => p.voz));
await writeFile('docs/guiones-seccion-1.md', `# Guiones de la sección 1

Esto es lo que hay que leer antes de generar ninguna voz. Se saca solo de las lecciones con \`npm run guiones\`: los cambios se hacen en \`src/data/curso/seccion1.ts\`.

Voz que habría que generar: ${frases.size} frases y palabras en japonés (${[...frases].join('').length} caracteres) y ${voz.length} frases en español (${voz.join('').length} caracteres).

Qué mirar:

- Que la explicación en español se entienda y suene como tú.
- Que no sobre ni falte nada en cada vídeo.
- Con el japonés, si algo te suena raro, apúntalo y lo contrastamos.

${t.join('\n').replaceAll('。.', '。')}`);
console.log(`docs/guiones-seccion-1.md: ${SECCION1.length} lecciones, ${frases.size} frases en japonés`);
await vite.close();
