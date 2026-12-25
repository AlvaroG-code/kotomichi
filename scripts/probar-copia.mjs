/**
 * Prueba de restauración: baja la última copia, la abre con tu frase y la carga en una base de datos vacía dentro de este ordenador.
 * No toca Supabase y no deja nada abierto en el disco. Uso: npm run probar-copia
 * Con un archivo detrás (npm run probar-copia -- copia.sql.gpg) usa ese en vez de bajar la última.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const REPO = 'AlvaroG-code/kotomichi-copias';
const GPG = ['C:/Program Files/Git/usr/bin/gpg.exe'].find(existsSync) ?? 'gpg';

/** Pide la frase sin enseñarla. */
function pedir(texto) {
  if (!process.stdin.isTTY) return readFileSync(0, 'utf8').split(/\r?\n/)[0];
  process.stdout.write(texto);
  return new Promise((bien) => {
    let frase = '';
    const { stdin } = process;
    stdin.setRawMode(true).setEncoding('utf8').resume();
    stdin.on('data', (trozo) => {
      for (const c of trozo.replace(/\x1b\[20[01]~/g, '')) {
        if (c === '\r' || c === '\n') { stdin.setRawMode(false).pause(); process.stdout.write('\n'); return bien(frase); }
        if (c === '\x03') process.exit(1);
        frase = c === '\b' || c === '\x7f' ? frase.slice(0, -1) : frase + c;
      }
    });
  });
}

const carpeta = await mkdtemp(join(tmpdir(), 'kotomichi-copia-'));
try {
  let archivo = process.argv[2];
  if (!archivo) {
    const [ultima] = JSON.parse(execFileSync('gh', ['run', 'list', '-R', REPO, '-w', 'copia.yml', '-s', 'success', '-L', '1', '--json', 'databaseId'], { encoding: 'utf8' }));
    if (!ultima) throw new Error('Todavía no hay ninguna copia terminada.');
    execFileSync('gh', ['run', 'download', String(ultima.databaseId), '-R', REPO, '-n', 'copia', '-D', carpeta]);
    archivo = join(carpeta, (await readdir(carpeta)).find((f) => f.endsWith('.gpg')));
  }
  console.log(`Copia: ${archivo.split(/[\\/]/).pop()}`);

  const frase = await pedir('Pega la frase de las copias y pulsa Intro (no se verá): ');
  const abierta = spawnSync(GPG, ['--batch', '--quiet', '--pinentry-mode', 'loopback', '--passphrase-fd', '0', '--decrypt', archivo.replaceAll('\\', '/')], { input: `${frase}\n`, encoding: 'utf8', maxBuffer: 2 ** 30 });
  if (abierta.status !== 0) throw new Error(/bad session key|bad passphrase/i.test(abierta.stderr) ? 'La frase no es la de esta copia.' : `No se ha podido abrir: ${abierta.stderr ?? abierta.error}`);

  // Cada tabla de la copia: nombre, columnas y filas
  const tablas = [...abierta.stdout.replaceAll('\r\n', '\n').matchAll(/^COPY (\w+\.\w+) \((.+)\) FROM stdin;\n([\s\S]*?)^\\\.$/gm)].map(([, nombre, columnas, filas]) => ({ nombre, columnas, filas }));
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`);
  // Las tablas de Supabase solo se imitan: aquí importa que estén los datos. Las nuestras salen de las migraciones de verdad
  for (const t of tablas.filter((x) => x.nombre.startsWith('auth.'))) {
    const columnas = t.columnas.split(', ').map((c) => `${c} ${c === 'id' && t.nombre === 'auth.users' ? 'uuid primary key' : c === 'user_id' ? 'uuid' : 'text'}`);
    await db.exec(`create table ${t.nombre} (${columnas.join(', ')})`);
  }
  for (const f of (await readdir('supabase/migrations')).sort()) await db.exec(await readFile(`supabase/migrations/${f}`, 'utf8'));

  await db.exec('set session_replication_role = replica');
  for (const t of tablas) await db.query(`copy ${t.nombre} (${t.columnas}) from '/dev/blob'`, [], { blob: new Blob([t.filas]) });
  await db.exec('set session_replication_role = origin');

  let mal = 0;
  const contar = async (sql) => (await db.query(`select count(*)::int as n ${sql}`)).rows[0].n;
  for (const nombre of ['auth.users', 'auth.identities', 'public.profiles', 'public.lesson_progress', 'public.item_state']) {
    const t = tablas.find((x) => x.nombre === nombre), esperadas = t ? t.filas.split('\n').length - 1 : -1;
    const hay = t ? await contar(`from ${nombre}`) : 0, bien = hay === esperadas;
    if (!bien) mal++;
    console.log(`${bien ? 'Bien' : 'MAL '}  ${nombre}: ${t ? `${hay} de ${esperadas} filas` : 'no está en la copia'}`);
  }
  if (!mal) {
    const sinPerfil = await contar('from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id)');
    const sinDuenno = await contar('from public.profiles p where not exists (select 1 from auth.users u where u.id = p.id)');
    if (sinPerfil || sinDuenno) { mal++; console.log(`MAL   ${sinPerfil} cuentas sin perfil y ${sinDuenno} perfiles sin cuenta`); }
    if (!await contar('from auth.users')) { mal++; console.log('MAL   La copia no tiene ninguna cuenta'); }
  }
  console.log(mal ? '\nLa copia tiene problemas.' : '\nLa copia se abre y se restaura bien.');
  process.exitCode = mal ? 1 : 0;
} catch (e) {
  console.log(`\nNo se ha podido probar. ${e.message}`);
  process.exitCode = 1;
} finally {
  await rm(carpeta, { recursive: true, force: true });
}
