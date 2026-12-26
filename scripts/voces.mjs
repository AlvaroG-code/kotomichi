/**
 * Genera las voces japonesas con VOICEVOX. El motor tiene que estar abierto en este ordenador (puerto 50021) y hace falta FFmpeg.
 *   npm run voces            genera solo lo que falta o ha cambiado
 *   npm run voces -- lista   enseña cómo se va a leer cada frase, sin generar nada
 * El acento no lo decide VOICEVOX: sale de `palabras.ts`, que está contrastado, con las reglas de más abajo.
 */
import { spawn } from 'node:child_process';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const vite = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', configFile: false, cacheDir: 'node_modules/.cache/guiones' });
const trae = (f) => vite.ssrLoadModule(`/src/${f}.ts`);
const [{ SECCION1 }, { EXTRAS1 }, { PALABRAS }, { KANA }, { golpes, grupos }, { archivoKana, archivoVoz, quienDice, quienContesta, VOCES_PALABRA, vozEjercicio, vozTexto }] = await Promise.all(['data/curso/seccion1', 'data/curso/extras1', 'data/curso/palabras', 'data/curso/kana', 'lib/japones', 'lib/voz'].map(trae));

// ---- Qué hay que decir ----
const dichos = new Map(), pon = (quien, ja) => dichos.set(archivoVoz(quien, ja), { quien, ja });
const frase = (x) => pon(quienDice(x.ja, x.es), x.ja);
for (const p of PALABRAS) for (const q of VOCES_PALABRA) pon(q, p.ja);
for (const k of KANA) dichos.set(archivoKana(k.hira), { quien: 'yui', suelto: k.hira });
for (const l of [...SECCION1, ...EXTRAS1]) {
  l.escena?.lineas.forEach((x) => pon(x.quien, x.ja));
  l.video?.planos.filter((x) => x.ja).forEach((x) => pon(x.quien ?? quienDice(x.ja, x.es), x.ja));
  [...(l.ejemplos ?? []), ...(l.hablar?.modelo ?? []), ...(l.fichas?.lista ?? []), ...(l.compara ? [l.compara] : []), ...(l.gramatica ? [l.gramatica, ...l.gramatica.ejemplos] : [])].forEach(frase);
  for (const e of l.practica) {
    const ja = e.t === 'completar' ? e.ja.replace('＿', e.opciones[0]) : e.ja ?? e.opciones?.[0];
    for (const [t, f] of [[ja, vozEjercicio(e)], ...(e.pares ?? []).map(([a]) => [a, vozTexto(a)])]) if (f && !dichos.has(f)) dichos.set(f, { quien: f.split('/')[2], ja: t });
    if (e.t === 'charla') for (const t of e.turnos) { if (t.ja) pon(e.con, t.ja); pon(quienContesta(t.opciones[0], e.con), t.opciones[0]); }
  }
}

// ---- Cómo se lee: moras en katakana, con ' tras la mora donde baja la voz y _ en las vocales que casi no suenan ----
// Frases hechas y piezas que no están en la lista de palabras, o que ahí van sin acento. Mora tras la que baja; 0, no baja
const FIJAS = { サラ: 1, ケン: 1, ルイス: 1, ユイ: 1, ミミ: 1, もり: 0, おはようございます: 8, おやすみなさい: 6, またね: 0, わかります: 4, ちがいます: 4, おねがいします: 6, もういちど: 0, うち: 0, すもも: 0, もも: 0, なまむぎ: 3, なまごめ: 0, なまたまご: 4, わんわん: 1, にゃあ: 1, けろけろ: 1, ちゅんちゅん: 1, もうもう: 1, ぶうぶう: 1 };
// Se dicen en dos golpes de entonación
const DOBLES = { ありがとうございます: [['ありがとう', 2], ['ございます', 4]], どういたしまして: [['どう', 1], ['いたしまして', 4]] };
const acentoDe = (p) => (/^[ぁ-ん]$/.test(p) ? 1 : undefined) ?? FIJAS[p] ?? PALABRAS.find((x) => x.ja === p)?.acento;
const VOCAL = { a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ' }, kata = (t) => t.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
/** «せんせい» suena «センセエ» y «ありがとう», «アリガトオ». */
function moras(pieza) {
  const salida = [];
  for (const g of golpes(pieza)) {
    const antes = salida.at(-1)?.ro.at(-1); let t = kata(g.t);
    if (g.t === 'ー') t = VOCAL[antes]; else if (g.t === 'い' && antes === 'e') t = 'エ'; else if (g.t === 'う' && antes === 'o') t = 'オ'; else if (g.ro === 'wa') t = 'ワ';
    salida.push({ t: { ヂ: 'ジ', ヅ: 'ズ', ヲ: 'オ' }[t] ?? t, ro: g.ro });
  }
  return salida;
}
function golpe(texto, acento) { const m = moras(texto); return { m, a: acento }; }
/** Un grupo de piezas («わたし-は») es un solo golpe de entonación. */
function unir(piezas) {
  if (piezas.length === 1 && DOBLES[piezas[0]]) return DOBLES[piezas[0]].map(([t, a]) => golpe(t, a));
  let m = [], a;
  for (const p of piezas) {
    const n = m.length;
    if (p === 'お' && piezas.length > 1) { m.push(...moras(p)); a = undefined; continue; }                         // お-くに: sigue la palabra
    if (a === undefined) { const x = p === 'そう' && piezas[1] === 'です' ? 1 : acentoDe(p); if (x === undefined || x === null) throw new Error(`Falta el acento de «${p}»`); a = x ? x + n : 0; m.push(...moras(p)); continue; }
    m.push(...moras(p));
    if (p === 'です' && !a) a = n + 1;
    else if (p === 'じゃないです' && !a) a = n + 2;
    else if (p === 'じん') { a = n - (/[ンー]/.test(piezas[0].at(-1)) ? 1 : 0); }   // Baja antes de じん; ん y ー no aguantan la bajada
    else if (p === 'ご') a = 0;
    else if (!/^(です|じゃないです|さん|は|も|の|か|ね)$/.test(p)) throw new Error(`No sé cómo unir «${p}»`);
  }
  return [{ m, a }];
}
const SORDA = /^(k|s|sh|t|ch|ts|h|f|p)[aiueoy]/, APAGA = /^(k|s|sh|ch|ts|h|f|p)y?[iu]$/;
function escribe({ m, a }, sigue) {
  const n = m.length, baja = a || n; let apagada = false;
  return m.map((x, i) => {
    const prox = m[i + 1]?.ro ?? sigue ?? '', fin = i === n - 1 && !sigue;
    // La «u» de です y ます casi no suena; tampoco la «i» y la «u» entre consonantes sordas
    const calla = !apagada && (/^s/.test(x.ro) && x.t === 'ス' && /^(デ|マ)$/.test(m[i - 1]?.t ?? '') && (fin || SORDA.test(prox)) || APAGA.test(x.ro) && SORDA.test(prox) && !(/^s/.test(x.ro) && /^s/.test(prox)) && !fin && i + 1 !== a);
    apagada = calla;
    return `${calla ? '_' : ''}${x.t}${i + 1 === baja ? "'" : ''}`;
  }).join('');
}
function lectura(ja) {
  const frases = []; let tramo = [];
  for (const g of grupos(ja)) {
    const pieza = g.filter((p) => !/^[。、？]+$/.test(p)), signo = g.find((p) => /^[。、？]+$/.test(p));
    if (pieza.length) tramo.push(...unir(pieza).map((x) => ({ ...x, pregunta: pieza.at(-1) === 'か' })));
    if (signo) { frases.push({ tramo, signo }); tramo = []; }
  }
  if (tramo.length) frases.push({ tramo, signo: '。' });
  return frases.map(({ tramo: t, signo }) => t.map((x, i) => escribe(x, t[i + 1]?.m[0].ro)).join('/') + (signo === '？' || (signo === '。' && t.at(-1).pregunta) ? '？' : '')).join('、');
}
for (const d of dichos.values()) d.kana = d.suelto ? `${d.suelto === 'を' ? 'オ' : kata(d.suelto)}'` : lectura(d.ja);
if (process.argv[2] === 'lista') { const v = new Map(); for (const d of dichos.values()) v.set(d.ja ?? d.suelto, d.kana); for (const [ja, k] of v) console.log(ja, '→', k); console.log(`${v.size} textos, ${dichos.size} audios`); await vite.close(); process.exit(); }

// ---- Las voces que eligió Álvaro. `suelo` evita que el final baje tanto que la voz se rompa ----
const NATURAL = { speedScale: 1, intonationScale: 1.12, pauseLengthScale: 0.85 }, VIVA = { speedScale: 1.06, intonationScale: 1.35, pauseLengthScale: 0.75 };
const VOCES = { sara: { id: 16, ...VIVA }, yui: { id: 14, ...NATURAL }, mori: { id: 109, ...VIVA }, ken: { id: 13, ...NATURAL, pitchScale: 0.06, suelo: 106 }, luis: { id: 53, ...VIVA, intonationScale: 1.2, suelo: 135 } };
const MOTOR = process.env.VOICEVOX ?? 'http://127.0.0.1:50021', FFMPEG = process.env.FFMPEG ?? 'ffmpeg', R = 24000, REGISTRO = 'scripts/voces.json';
const pide = async (ruta, cuerpo) => { const r = await fetch(MOTOR + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo && JSON.stringify(cuerpo) }); if (!r.ok) throw new Error(`${ruta}: ${r.status} ${await r.text()}`); return r; };

function suavizar(frases, suelo) {
  const L = Math.log(suelo);
  for (const f of frases) {
    for (const m of f.moras) if (m.pitch && m.pitch < L) m.pitch = L - 0.4 * (L - m.pitch);
    if (f.pause_mora || f === frases.at(-1)) { const m = f.moras.at(-1); if (m.text === 'ス' && m.consonant_length) m.consonant_length = Math.min(m.consonant_length, 0.115); m.vowel_length = Math.min(m.vowel_length, 0.12); }
  }
}
/** Filtro que separa el siseo (por encima de unos 3500 Hz) del resto. */
const ALTO = (() => { const n = 101, h = []; for (let i = 0; i < n; i++) { const k = i - 50, c = 3500 / R; h.push(-(k ? Math.sin(2 * Math.PI * c * k) / (Math.PI * k) : 2 * c) * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (n - 1)))); } h[50] += 1; return h; })();
function nivel(x, ms) { const n = Math.round((R * ms) / 1000), s = new Float64Array(x.length + 1); for (let i = 0; i < x.length; i++) s[i + 1] = s[i] + x[i] * x[i]; return x.map((_, i) => { const a = Math.max(0, i - (n >> 1)), b = Math.min(x.length, i + (n >> 1) + 1); return Math.sqrt((s[b] - s[a]) / (b - a) + 1e-12); }); }
/** Baja la «s» que sobresale, apaga el final poco a poco y deja todas las voces al mismo volumen. */
function limpiar(x) {
  const alto = x.map((_, i) => { let s = 0; for (let k = 0; k < 101; k++) s += ALTO[k] * (x[i + 50 - k] ?? 0); return s; }), bajo = x.map((v, i) => v - alto[i]);
  const eb = nivel(bajo, 20), ea = nivel(alto, 8), max = eb.reduce((a, b) => Math.max(a, b), 0); let suma = 0, cuantos = 0, fin = 0;
  for (let i = 0; i < x.length; i++) if (eb[i] > max * 0.25) { suma += bajo[i] ** 2; cuantos++; }
  const voz = Math.sqrt(suma / cuantos), tope = voz * 10 ** (-17 / 20); for (let i = 0; i < x.length; i++) if (eb[i] > voz * 0.16) fin = i;
  const cola = Math.round(0.17 * R), total = fin + cola + Math.round(0.12 * R), sube = 10 ** (-17 / 20) / voz;
  return Float64Array.from({ length: total }, (_, i) => (i >= x.length ? 0 : sube * (bajo[i] + alto[i] * Math.min(1, (tope / ea[i]) ** 0.9)) * (i <= fin ? 1 : i < fin + cola ? 0.5 + 0.5 * Math.cos((Math.PI * (i - fin)) / cola) : 0)));
}
const aMp3 = (x, donde) => new Promise((bien, mal) => {
  const p = spawn(FFMPEG, ['-y', '-v', 'error', '-f', 's16le', '-ar', String(R), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.85:level=false', '-ar', '44100', '-b:a', '80k', '-map_metadata', '-1', donde], { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] });
  p.on('error', mal); p.on('close', (c) => (c ? mal(new Error(`FFmpeg ha fallado con ${donde}`)) : bien()));
  p.stdin.end(Buffer.from(Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767).buffer));
});
/** Un kana suelto: el motor lo hace tan corto y grave que la voz se rompe. Se alarga y se sostiene en un tono más alto, igual para todos. */
const SUELTO = { dura: 0.36, tono: 260 };
/** Las vocales solas empiezan con un soplo que parece una «h»: se quita hasta que la voz vibra con regularidad. */
function sinSoplo(x) {
  const n = 720, regular = (c) => { let mejor = 0, e = 1e-9; for (let i = 0; i < n; i++) e += x[c + i] ** 2; for (let k = 60; k < 260; k++) { let s = 0; for (let i = 0; i < n - k; i++) s += x[c + i] * x[c + i + k]; mejor = Math.max(mejor, ((s / e) * n) / (n - k)); } return mejor; };
  const max = nivel(x, 10).reduce((a, b) => Math.max(a, b), 0), niv = nivel(x, 10); let c = 0; while (c + n < x.length && (niv[c + n / 2] < max * 0.3 || regular(c) < 0.8)) c += 120;
  const pone = Math.round(0.03 * R); return Float64Array.from({ length: x.length - c + pone }, (_, i) => (i < pone ? 0 : x[c + i - pone] * Math.min(1, (i - pone) / (0.02 * R))));
}
async function generar(archivo, { quien, kana, suelto }) {
  const { id, suelo, ...ajustes } = VOCES[quien];
  const frases = await (await pide(`/accent_phrases?speaker=${id}&is_kana=true&text=${encodeURIComponent(kana)}`)).json(); if (suelo) suavizar(frases, suelo);
  if (suelto) for (const m of frases[0].moras) { m.vowel_length = SUELTO.dura; m.pitch = Math.log(SUELTO.tono); }
  const wav = Buffer.from(await (await pide(`/synthesis?speaker=${id}`, { accent_phrases: frases, pitchScale: 0, volumeScale: 1, prePhonemeLength: 0.08, postPhonemeLength: 0.2, pauseLength: null, outputSamplingRate: R, outputStereo: false, ...ajustes })).arrayBuffer());
  const en = wav.indexOf('data') + 8, x = Float64Array.from({ length: (wav.length - en) >> 1 }, (_, i) => wav.readInt16LE(en + i * 2) / 32768);
  await aMp3(limpiar(suelto && /^[あいうえお]$/.test(suelto) ? sinSoplo(x) : x), `public${archivo}`);
}
const registro = await readFile(REGISTRO, 'utf8').then(JSON.parse, () => ({})), hay = new Set((await readdir('public/voz', { recursive: true }).catch(() => [])).map((f) => `/voz/${f.replaceAll('\\', '/')}`));
const receta = (d) => `${d.kana} ${JSON.stringify(VOCES[d.quien])}${d.suelto ? ` ${JSON.stringify(SUELTO)}${/^[あいうえお]$/.test(d.suelto) ? ' sin soplo' : ''}` : ''}`, cola = [...dichos].filter(([f, d]) => !hay.has(f) || registro[f] !== receta(d));
for (const q of Object.keys(VOCES)) await mkdir(`public/voz/${q}`, { recursive: true });
let hechos = 0; const de = cola.length, guardar = () => writeFile(REGISTRO, `${JSON.stringify(Object.fromEntries(Object.entries(registro).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);
await Promise.all(Array.from({ length: 4 }, async () => { for (let c; (c = cola.shift());) { await generar(...c); registro[c[0]] = receta(c[1]); if (++hechos % 50 === 0) { console.log(`${hechos} de ${de}`); await guardar(); } } }));
// Lo que ya no dice ninguna lección se borra
for (const f of [...hay].filter((x) => x.endsWith('.mp3') && !dichos.has(x))) await rm(`public${f}`);
for (const f of Object.keys(registro)) if (!dichos.has(f)) delete registro[f];
await guardar(); console.log(`${hechos} audios nuevos, ${dichos.size} en total`); await vite.close();
