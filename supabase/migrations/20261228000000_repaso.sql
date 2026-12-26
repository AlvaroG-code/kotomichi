-- Entrega 5: estados y repaso diario. El estado, la memoria y la próxima fecha los calcula el servidor a partir de las respuestas.
-- La web anterior sigue funcionando con esto puesto: lo que envía sin fecha cuenta como respondido hoy.
alter table public.item_state
  add column dificultad real not null default 0 check (dificultad between 0 and 10),
  add column ultimo date,
  add column fallado date,
  add column de_oido boolean not null default false,
  add column del_espanol boolean not null default false;

-- Una respuesta. Son las mismas cuentas que src/lib/memoria.ts (FSRS 6), y una prueba comprueba que salgan iguales
create function private.responder(m public.item_state, dia date, bien boolean, modo text) returns public.item_state language plpgsql immutable set search_path = '' as $$
declare
  w constant float8[] := array[0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  hoy date := greatest(m.ultimo, dia);
  primera boolean := m.ultimo is distinct from hoy;
  s float8 := m.memoria::numeric; s2 float8;
  d float8 := m.dificultad::numeric; d2 float8;
  facil float8 := w[5] - exp(3 * w[6]) + 1; normal float8 := w[5] - exp(2 * w[6]) + 1;
  r float8; tope integer;
begin
  if d = 0 then d := normal; end if;
  s2 := s; d2 := d;
  r := case when s > 0 then power(1 + (power(0.9::float8, -1 / w[21]) - 1) * greatest(0, hoy - coalesce(m.ultimo, hoy)) / s, -w[21]) else 0 end;
  if bien then
    if primera then
      s2 := case when s > 0 then s * (1 + exp(w[9]) * (11 - d) * power(s, -w[10]) * (exp((1 - r) * w[11]) - 1)) else w[3] end;
      d2 := case when s > 0 then w[8] * facil + (1 - w[8]) * d else normal end;
      m.dias_acierto := m.dias_acierto + 1;
    end if;
    m.dias_acierto := greatest(1, m.dias_acierto);
    m.de_oido := m.de_oido or modo is not distinct from 'oido';
    m.del_espanol := m.del_espanol or modo is not distinct from 'es';
  else
    m.fallos := least(m.fallos + 1, 100000);
    if m.fallado is distinct from hoy then
      s2 := case when not s > 0 then w[1]
        when primera then least(s, w[12] * power(d, -w[13]) * (power(s + 1, w[14]) - 1) * exp((1 - r) * w[15]))
        else least(s, power(s, 1 - w[20]) * exp(w[18] * (w[19] - 2))) end;
      d2 := case when s > 0 then w[8] * facil + (1 - w[8]) * (d + w[7] * 2 * (10 - d) / 9) else w[5] end;
      if m.estado > 1 then m.estado := m.estado - 1; end if;
      m.fallado := hoy;
    end if;
  end if;
  m.ultimo := hoy;
  m.memoria := round(least(36500, greatest(0.1, s2))::numeric, 2);
  m.dificultad := round(least(10, greatest(1, d2))::numeric, 2);
  if m.fallado is not distinct from hoy then
    m.estado := greatest(m.estado, least(1, m.dias_acierto)); m.proxima := hoy + 1;
  else
    m.estado := greatest(m.estado, case when m.dias_acierto >= 5 and m.de_oido and m.del_espanol and m.memoria >= 21 then 3 when m.dias_acierto >= 3 and m.de_oido and m.memoria >= 7 then 2 when m.dias_acierto > 0 then 1 else 0 end);
    tope := case when m.dias_acierto < 2 then 1 when m.dias_acierto = 2 then 3 when m.estado < 2 then 7 when m.estado < 3 then 21 else 180 end;
    m.proxima := hoy + least(tope, greatest(1, round(m.memoria::numeric)::integer));
  end if;
  return m;
end $$;
revoke execute on function private.responder(public.item_state, date, boolean, text) from public, anon, authenticated;

create or replace function public.guardar_avance(datos jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare
  yo uuid := auth.uid(); x record; m public.item_state;
  -- En algún sitio del mundo ya es mañana: no se admite nada más allá, ni de hace más de dos meses
  tarde date := ((now() at time zone 'UTC') + interval '14 hours')::date;
begin
  if yo is null then raise exception 'hace falta entrar' using errcode = '42501'; end if;
  if datos is null or jsonb_typeof(datos -> 'lecciones') is distinct from 'array' or jsonb_typeof(datos -> 'items') is distinct from 'array'
    or pg_column_size(datos) > 100000 or jsonb_array_length(datos -> 'lecciones') > 100 or jsonb_array_length(datos -> 'items') > 500 then
    raise exception 'avance no válido' using errcode = '22023';
  end if;

  insert into public.lesson_progress as p (user_id, leccion, estado, mejor)
  select yo, l.leccion, case when bool_or(l.estado = 'hecha') then 'hecha' else 'empezada' end, max(least(greatest(coalesce(l.mejor, 0), 0), 100))
  from jsonb_to_recordset(datos -> 'lecciones') as l (leccion text, estado text, mejor integer)
  group by l.leccion
  on conflict (user_id, leccion) do update set
    estado = case when 'hecha' in (p.estado, excluded.estado) then 'hecha' else 'empezada' end,
    mejor = greatest(p.mejor, excluded.mejor), actualizado = now();

  -- Cada fila es una respuesta, en el orden en que se dio
  for x in
    select i.*, greatest(least(coalesce(i.dia, current_date), tarde), current_date - 60) as cuando
    from jsonb_array_elements(datos -> 'items') with ordinality as e (v, n), jsonb_to_record(e.v) as i (tipo text, item text, aciertos integer, fallos integer, dia date, modo text)
    order by e.n
  loop
    insert into public.item_state (user_id, tipo, item) values (yo, x.tipo, x.item) on conflict do nothing;
    select * into m from public.item_state s where s.user_id = yo and s.tipo = x.tipo and s.item = x.item for update;
    if x.fallos > 0 then m := private.responder(m, x.cuando, false, x.modo); m.fallos := least(m.fallos + least(x.fallos, 100) - 1, 100000); end if;
    if x.aciertos > 0 then m := private.responder(m, x.cuando, true, x.modo); end if;
    update public.item_state s set estado = m.estado, dias_acierto = m.dias_acierto, fallos = m.fallos, memoria = m.memoria, proxima = m.proxima,
      dificultad = m.dificultad, ultimo = m.ultimo, fallado = m.fallado, de_oido = m.de_oido, del_espanol = m.del_espanol, actualizado = now()
    where s.user_id = yo and s.tipo = x.tipo and s.item = x.item;
  end loop;
end $$;

-- Al pasar lo hecho sin cuenta se guarda también lo nuevo, con los mismos topes: como mucho «casi aprendida»
create or replace function public.importar_invitado(datos jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  yo uuid := auth.uid();
  lecciones integer; items integer;
begin
  if yo is null then raise exception 'hace falta entrar' using errcode = '42501'; end if;
  if datos is null or jsonb_typeof(datos -> 'lecciones') is distinct from 'array' or jsonb_typeof(datos -> 'items') is distinct from 'array'
    or pg_column_size(datos) > 500000 or jsonb_array_length(datos -> 'lecciones') > 100 or jsonb_array_length(datos -> 'items') > 2000 then
    raise exception 'progreso no válido' using errcode = '22023';
  end if;
  update public.profiles set invitado_importado = now() where id = yo and invitado_importado is null;
  if not found then return jsonb_build_object('importado', false); end if;

  insert into public.lesson_progress (user_id, leccion, estado, mejor)
  select yo, l.leccion, l.estado, least(greatest(coalesce(l.mejor, 0), 0), 100)
  from jsonb_to_recordset(datos -> 'lecciones') as l (leccion text, estado text, mejor integer)
  on conflict do nothing;
  get diagnostics lecciones = row_count;

  insert into public.item_state (user_id, tipo, item, estado, dias_acierto, fallos, memoria, proxima, dificultad, ultimo, fallado, de_oido, del_espanol)
  select yo, i.tipo, i.item, least(greatest(coalesce(i.estado, 0), 0), 2), least(greatest(coalesce(i.dias_acierto, 0), 0), 3),
    least(greatest(coalesce(i.fallos, 0), 0), 1000), least(greatest(coalesce(i.memoria, 0), 0), 7), least(i.proxima, current_date + 7),
    least(greatest(coalesce(i.dificultad, 0), 0), 10), least(i.ultimo, current_date), least(i.fallado, current_date), coalesce(i.de_oido, false), coalesce(i.del_espanol, false)
  from jsonb_to_recordset(datos -> 'items') as i (tipo text, item text, estado integer, dias_acierto integer, fallos integer, memoria real, proxima date, dificultad real, ultimo date, fallado date, de_oido boolean, del_espanol boolean)
  on conflict do nothing;
  get diagnostics items = row_count;
  return jsonb_build_object('importado', true, 'lecciones', lecciones, 'items', items);
end $$;
