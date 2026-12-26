/** Las reglas de la base de datos, probadas con dos personas y un visitante en un PostgreSQL de verdad, sin internet. */
import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { responder, sumar, type Medida, type Modo } from '../../src/lib/memoria';

const SARA = '00000000-0000-4000-8000-00000000000a', KEN = '00000000-0000-4000-8000-00000000000b';
let db: PGlite;

/** Lo que Supabase trae ya puesto. Se le dan todos los permisos por defecto, como en los proyectos antiguos: así se prueba que los quitamos. */
const SUPABASE = `
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, created_at timestamptz default now(), last_sign_in_at timestamptz, raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;`;

/** Ejecuta algo como lo haría la web de esa persona. */
async function como(quien: string | null, sql: string, datos: unknown[] = []) {
  return db.transaction(async (t) => {
    await t.query(`select set_config('request.jwt.claim.sub', $1, true)`, [quien ?? '']);
    await t.exec(`set local role ${quien ? 'authenticated' : 'anon'}`);
    return (await t.query<Record<string, unknown>>(sql, datos)).rows;
  });
}
const importar = (quien: string | null, datos: unknown) => como(quien, 'select public.importar_invitado($1) as r', [JSON.stringify(datos)]);
const PROGRESO = { lecciones: [{ leccion: '1.1', estado: 'hecha', mejor: 900 }], items: [{ tipo: 'kana', item: 'あ', estado: 3, dias_acierto: 50, fallos: -4, memoria: 9999, proxima: '2099-01-01' }] };

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const f of (await readdir('supabase/migrations')).sort()) await db.exec(await readFile(`supabase/migrations/${f}`, 'utf8'));
}, 30000);
beforeEach(async () => {
  await db.exec('delete from auth.users');
  await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, 'sara@ejemplo.test', '{"full_name":"Sara Real"}'), ($2, 'ken@ejemplo.test', '{}')`, [SARA, KEN]);
});

describe('un visitante sin cuenta', () => {
  it.each(['profiles', 'lesson_progress', 'item_state'])('no lee ni escribe en %s', async (tabla) => {
    await expect(como(null, `select * from public.${tabla}`)).rejects.toThrow(/permission denied/);
    await expect(como(null, `delete from public.${tabla}`)).rejects.toThrow(/permission denied/);
  });
  it('no usa las funciones', async () => {
    for (const f of ['mis_datos()', 'borrar_cuenta()', `importar_invitado('{}')`]) await expect(como(null, `select public.${f}`)).rejects.toThrow(/permission denied/);
  });
});

describe('una persona con cuenta', () => {
  it('solo ve lo suyo', async () => {
    await importar(KEN, PROGRESO);
    expect(await como(SARA, 'select id from public.profiles')).toEqual([{ id: SARA }]);
    expect(await como(SARA, 'select * from public.item_state')).toEqual([]);
    expect(await como(SARA, 'select * from public.lesson_progress')).toEqual([]);
    expect(await como(KEN, 'select item from public.item_state')).toEqual([{ item: 'あ' }]);
  });
  it('cambia su perfil y no el de otra', async () => {
    expect(await como(SARA, `update public.profiles set alias = 'Sara_1', visible = true returning id`)).toEqual([{ id: SARA }]);
    expect(await como(SARA, `update public.profiles set alias = 'robado' where id = $1 returning id`, [KEN])).toEqual([]);
    // Dos alias iguales no pueden ser, ni cambiando mayúsculas
    await expect(como(KEN, `update public.profiles set alias = 'SARA_1'`)).rejects.toThrow(/profiles_alias/);
  });
  it('no se inventa progreso, ni cambia lo que lleva el servidor', async () => {
    for (const sql of [
      `insert into public.item_state (user_id, tipo, item, estado) values ('${SARA}', 'kana', 'い', 3)`, `update public.item_state set estado = 3`, `delete from public.lesson_progress`,
      `insert into public.lesson_progress (user_id, leccion, estado) values ('${SARA}', '1.1', 'hecha')`, `update public.profiles set invitado_importado = null`, `update public.profiles set id = '${KEN}'`,
      `insert into public.profiles (id) values ('${KEN}')`, `delete from public.profiles`, `truncate public.profiles cascade`, `select * from auth.users`, `create table private.x ()`, `select private.nuevo_perfil()`,
    ]) await expect(como(SARA, sql), sql).rejects.toThrow(/permission denied/);
  });
  it.each(['ab', 'con espacio', 'sara@ejemplo.test', '<b>sara</b>', 'Admin', 'x'.repeat(21)])('no puede llamarse «%s»', async (alias) => {
    await expect(como(SARA, 'update public.profiles set alias = $1', [alias])).rejects.toThrow(/check constraint/);
  });
  it('sin alias no puede aparecer en público', async () => {
    await expect(como(SARA, 'update public.profiles set visible = true')).rejects.toThrow(/check constraint/);
  });
  it('empieza oculta y sin el nombre de Google', async () => {
    expect(await como(SARA, 'select alias, visible from public.profiles')).toEqual([{ alias: null, visible: false }]);
  });
});

describe('progreso de invitado', () => {
  it('se importa una vez y con topes', async () => {
    expect((await importar(SARA, PROGRESO))[0].r).toEqual({ importado: true, lecciones: 1, items: 1 });
    expect(await como(SARA, 'select estado, dias_acierto, fallos, memoria, proxima <= current_date + 7 as pronto from public.item_state')).toEqual([{ estado: 2, dias_acierto: 3, fallos: 0, memoria: 7, pronto: true }]);
    expect(await como(SARA, 'select mejor from public.lesson_progress')).toEqual([{ mejor: 100 }]);
    expect((await importar(SARA, { lecciones: [{ leccion: '1.2', estado: 'hecha' }], items: [] }))[0].r).toEqual({ importado: false });
  });
  it('rechaza lo que no tiene sentido y deja volver a intentarlo', async () => {
    for (const malo of [null, {}, { lecciones: {}, items: [] }, { lecciones: [{ leccion: '9.1', estado: 'hecha' }], items: [] }, { lecciones: [], items: Array.from({ length: 2001 }, (_, i) => ({ tipo: 'kana', item: `${i}` })) }])
      await expect(importar(SARA, malo)).rejects.toThrow();
    expect((await importar(SARA, PROGRESO))[0].r).toMatchObject({ importado: true });
  });
});

describe('avance de las lecciones', () => {
  const avance = (quien: string | null, datos: unknown) => como(quien, 'select public.guardar_avance($1)', [JSON.stringify(datos)]);
  const UNO = { lecciones: [{ leccion: '1.1', estado: 'hecha', mejor: 900 }], items: [{ tipo: 'kana', item: 'あ', aciertos: 3, fallos: 1 }, { tipo: 'kana', item: 'い', aciertos: 0, fallos: 2 }] };
  it('lo que envía la web anterior vale, sin pasar de «en curso», y nadie más lo ve', async () => {
    await avance(SARA, UNO);
    await avance(SARA, { lecciones: [{ leccion: '1.1', estado: 'empezada', mejor: 10 }], items: [{ tipo: 'kana', item: 'あ', aciertos: 0, fallos: 1 }] });
    expect(await como(SARA, 'select leccion, estado, mejor from lesson_progress')).toEqual([{ leccion: '1.1', estado: 'hecha', mejor: 100 }]);
    expect(await como(SARA, 'select item, estado, dias_acierto, fallos from item_state order by item')).toEqual([{ item: 'あ', estado: 1, dias_acierto: 1, fallos: 2 }, { item: 'い', estado: 0, dias_acierto: 0, fallos: 2 }]);
    expect(await como(KEN, 'select * from item_state')).toEqual([]);
  });
  it('rechaza a quien no ha entrado y lo que no es válido', async () => {
    await expect(avance(null, UNO)).rejects.toThrow(/permission denied/);
    await expect(avance(SARA, { lecciones: 'x', items: [] })).rejects.toThrow(/no válido/);
    await expect(avance(SARA, { lecciones: [{ leccion: '9.1', estado: 'hecha' }], items: [] })).rejects.toThrow(/check constraint/);
    await expect(avance(SARA, { lecciones: [], items: [{ tipo: 'puntos', item: 'x', aciertos: 1 }] })).rejects.toThrow(/check constraint/);
  });
});

describe('repaso', () => {
  const HOY = new Date().toISOString().slice(0, 10), DIA = (n: number) => sumar(HOY, n);
  const enviar = (quien: string, items: unknown[]) => como(quien, 'select public.guardar_avance($1)', [JSON.stringify({ lecciones: [], items })]);
  const COLUMNAS = 'estado, dias_acierto, fallos, memoria, dificultad, de_oido, del_espanol, proxima::text, ultimo::text, fallado::text';
  it('la base de datos y el navegador hacen la misma cuenta', async () => {
    // Azar repetible: cien historias distintas, con fallos, días saltados y varias respuestas en un día
    let azar = 7; const suerte = () => (azar = (azar * 16807) % 2147483647) / 2147483647, items: unknown[] = [], espero = new Map<string, Medida>();
    for (let n = 0; n < 60; n++) {
      let m: Medida = { estado: 0, dias_acierto: 0, fallos: 0, memoria: 0, proxima: null, dificultad: 0, ultimo: null, fallado: null, de_oido: false, del_espanol: false }, dia = DIA(-58);
      for (let i = 0; i < 8 && dia <= HOY; i++) {
        const bien = suerte() > 0.25, modo = (['ja', 'oido', 'es'] as Modo[])[Math.floor(suerte() * 3)];
        m = responder(m, { dia, bien, modo }); items.push({ tipo: 'palabra', item: `p${n}`, dia, modo, aciertos: bien ? 1 : 0, fallos: bien ? 0 : 1 });
        dia = sumar(dia, Math.floor(suerte() * 14));
      }
      espero.set(`p${n}`, m);
    }
    for (let i = 0; i < items.length; i += 200) await enviar(SARA, items.slice(i, i + 200));
    const filas = await como(SARA, `select item, ${COLUMNAS} from item_state`);
    expect(filas).toHaveLength(60);
    for (const { item, memoria, dificultad, ...resto } of filas) {
      const { memoria: m, dificultad: d, ...e } = espero.get(item as string)!;
      expect(resto, item as string).toEqual(e); expect(memoria as number).toBeCloseTo(m, 1); expect(dificultad as number).toBeCloseTo(d!, 1);
    }
    expect(new Set(filas.map((f) => f.estado)).size).toBeGreaterThan(2);
  });
  it('no se puede adelantar el calendario ni saltarse días en una sola vez', async () => {
    await enviar(SARA, ['2099-01-01', '2099-02-01', '2099-03-01', '2099-04-01', '2099-05-01'].map((dia, i) => ({ tipo: 'palabra', item: 'ねこ', aciertos: 1, fallos: 0, dia, modo: i % 2 ? 'es' : 'oido' })));
    const [f] = await como(SARA, `select ${COLUMNAS} from item_state`);
    expect(f).toMatchObject({ estado: 1, dias_acierto: 1 }); expect((f.ultimo as string) <= DIA(1)).toBe(true);
  });
  it('nadie llama a la cuenta por su lado', async () => {
    await expect(como(SARA, `select private.responder(null, current_date, true, 'es')`)).rejects.toThrow(/permission denied/);
  });
});

describe('mis datos', () => {
  it('descarga lo propio y nada de otra persona', async () => {
    await importar(SARA, PROGRESO);
    const texto = JSON.stringify((await como(SARA, 'select public.mis_datos() as d'))[0].d);
    expect(texto).toContain('sara@ejemplo.test'); expect(texto).toContain('あ'); expect(texto).not.toContain('ken@'); expect(texto).not.toContain(KEN);
  });
  it('borrar la cuenta se lleva todo lo suyo y solo lo suyo', async () => {
    await importar(SARA, PROGRESO); await importar(KEN, PROGRESO);
    await como(SARA, 'select public.borrar_cuenta()');
    for (const [tabla, id] of [['auth.users', 'id'], ['public.profiles', 'id'], ['public.lesson_progress', 'user_id'], ['public.item_state', 'user_id']])
      expect((await db.query(`select ${id} as id from ${tabla}`)).rows, tabla).toEqual([{ id: KEN }]);
  });
});

it('todas las tablas públicas tienen reglas por fila, y las que se creen después nacen cerradas', async () => {
  expect((await db.query(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)).rows).toEqual([]);
  await db.exec('create table public.futura (x int); create function public.futura_f() returns int language sql as $$ select 1 $$;');
  await expect(como(SARA, 'select * from public.futura')).rejects.toThrow(/permission denied/);
  await expect(como(SARA, 'select public.futura_f()')).rejects.toThrow(/permission denied/);
});
