-- Entrega 3: perfil y progreso de cada persona.
-- Regla general: nadie puede nada, y se abre solo lo que hace falta. La web solo lee lo suyo y cambia cuatro datos de su perfil.
-- El progreso lo escriben funciones del servidor, nunca el navegador directamente.

-- Lo que se cree más adelante también nace cerrado
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges revoke execute on functions from public;

-- Lo que el navegador no puede ver: aquí irán las respuestas de los exámenes
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Nunca se rellena solo con el nombre de Google: lo elige la persona
  alias text check (alias ~ '^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_-]{3,20}$' and lower(alias) not in ('admin', 'administrador', 'kotomichi', 'moderador', 'soporte')),
  avatar text not null default 'gato' check (avatar in ('gato', 'perro', 'pajaro', 'pez', 'luna', 'flor')),
  zona text not null default 'Europe/Madrid' check (length(zona) between 1 and 60),
  -- Aparecer en la clasificación es voluntario y empieza apagado
  visible boolean not null default false,
  invitado_importado timestamptz,
  creado timestamptz not null default now(),
  check (alias is not null or not visible)
);
create unique index profiles_alias on public.profiles (lower(alias));

create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  leccion text not null check (leccion ~ '^[1-8]\.[1-9][0-9]?$'),
  estado text not null check (estado in ('empezada', 'hecha')),
  mejor smallint not null default 0 check (mejor between 0 and 100),
  actualizado timestamptz not null default now(),
  primary key (user_id, leccion)
);

-- Una fila por cada cosa que se aprende. estado: 0 no aprendida, 1 en curso, 2 casi aprendida, 3 aprendida
create table public.item_state (
  user_id uuid not null references public.profiles (id) on delete cascade,
  tipo text not null check (tipo in ('kana', 'kanji', 'palabra', 'gramatica')),
  item text not null check (length(item) between 1 and 40),
  estado smallint not null default 0 check (estado between 0 and 3),
  dias_acierto smallint not null default 0 check (dias_acierto >= 0),
  fallos integer not null default 0 check (fallos >= 0),
  memoria real not null default 0 check (memoria >= 0),
  proxima date,
  actualizado timestamptz not null default now(),
  primary key (user_id, tipo, item)
);

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.item_state enable row level security;

revoke all on public.profiles, public.lesson_progress, public.item_state from public, anon, authenticated;
grant select on public.profiles, public.lesson_progress, public.item_state to authenticated;
grant update (alias, avatar, zona, visible) on public.profiles to authenticated;

create policy "ver mi perfil" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "cambiar mi perfil" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "ver mis lecciones" on public.lesson_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "ver mis repasos" on public.item_state for select to authenticated using ((select auth.uid()) = user_id);

-- Al registrarse nace un perfil vacío. No se copia ni el correo ni el nombre
create function private.nuevo_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
revoke execute on function private.nuevo_perfil() from public, anon, authenticated;
create trigger al_registrarse after insert on auth.users for each row execute function private.nuevo_perfil();

-- Guarda en la cuenta lo hecho sin registrarse. Una sola vez, y si la cuenta ya tenía algo, gana la cuenta.
-- El navegador se puede manipular: por eso llega como mucho a «casi aprendida» y no da puntos.
create function public.importar_invitado(datos jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  yo uuid := auth.uid();
  lecciones integer; items integer;
begin
  if yo is null then raise exception 'hace falta entrar' using errcode = '42501'; end if;
  if datos is null or jsonb_typeof(datos -> 'lecciones') is distinct from 'array' or jsonb_typeof(datos -> 'items') is distinct from 'array'
    or pg_column_size(datos) > 300000 or jsonb_array_length(datos -> 'lecciones') > 100 or jsonb_array_length(datos -> 'items') > 2000 then
    raise exception 'progreso no válido' using errcode = '22023';
  end if;
  -- Marcarlo primero evita que dos pestañas lo importen a la vez
  update public.profiles set invitado_importado = now() where id = yo and invitado_importado is null;
  if not found then return jsonb_build_object('importado', false); end if;

  insert into public.lesson_progress (user_id, leccion, estado, mejor)
  select yo, l.leccion, l.estado, least(greatest(coalesce(l.mejor, 0), 0), 100)
  from jsonb_to_recordset(datos -> 'lecciones') as l (leccion text, estado text, mejor integer)
  on conflict do nothing;
  get diagnostics lecciones = row_count;

  insert into public.item_state (user_id, tipo, item, estado, dias_acierto, fallos, memoria, proxima)
  select yo, i.tipo, i.item, least(greatest(coalesce(i.estado, 0), 0), 2), least(greatest(coalesce(i.dias_acierto, 0), 0), 3),
    least(greatest(coalesce(i.fallos, 0), 0), 1000), least(greatest(coalesce(i.memoria, 0), 0), 7), least(i.proxima, current_date + 7)
  from jsonb_to_recordset(datos -> 'items') as i (tipo text, item text, estado integer, dias_acierto integer, fallos integer, memoria real, proxima date)
  on conflict do nothing;
  get diagnostics items = row_count;
  return jsonb_build_object('importado', true, 'lecciones', lecciones, 'items', items);
end $$;

-- Descargar mis datos (RGPD): todo lo que hay de esta persona, y de nadie más
create function public.mis_datos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'hace falta entrar' using errcode = '42501'; end if;
  return jsonb_build_object(
    'descargado', now(),
    'cuenta', (select jsonb_build_object('correo', u.email, 'alta', u.created_at, 'ultima_entrada', u.last_sign_in_at, 'datos_de_acceso', u.raw_user_meta_data) from auth.users u where u.id = yo),
    'perfil', (select to_jsonb(p) from public.profiles p where p.id = yo),
    'lecciones', coalesce((select jsonb_agg(to_jsonb(l) - 'user_id' order by l.leccion) from public.lesson_progress l where l.user_id = yo), '[]'),
    'repasos', coalesce((select jsonb_agg(to_jsonb(i) - 'user_id' order by i.tipo, i.item) from public.item_state i where i.user_id = yo), '[]')
  );
end $$;

-- Borrar la cuenta: al quitar el usuario se va todo lo suyo en cascada. Solo puede borrarse a sí mismo
create function public.borrar_cuenta() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'hace falta entrar' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.importar_invitado(jsonb), public.mis_datos(), public.borrar_cuenta() from public, anon, authenticated;
grant execute on function public.importar_invitado(jsonb), public.mis_datos(), public.borrar_cuenta() to authenticated;
