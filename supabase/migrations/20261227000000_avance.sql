-- Entrega 4: guardar en la cuenta lo que se hace en las lecciones.
-- No da puntos ni pasa de «en curso»: los demás estados los calculará el servidor con el repaso diario (entrega 5).
create function public.guardar_avance(datos jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid();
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

  insert into public.item_state as s (user_id, tipo, item, estado, dias_acierto, fallos)
  select yo, i.tipo, i.item, case when sum(coalesce(i.aciertos, 0)) > 0 then 1 else 0 end, case when sum(coalesce(i.aciertos, 0)) > 0 then 1 else 0 end,
    sum(least(greatest(coalesce(i.fallos, 0), 0), 100))::integer
  from jsonb_to_recordset(datos -> 'items') as i (tipo text, item text, aciertos integer, fallos integer)
  group by i.tipo, i.item
  on conflict (user_id, tipo, item) do update set
    estado = greatest(s.estado, excluded.estado), dias_acierto = greatest(s.dias_acierto, excluded.dias_acierto),
    fallos = least(s.fallos + excluded.fallos, 100000), actualizado = now();
end $$;
revoke execute on function public.guardar_avance(jsonb) from public, anon, authenticated;
grant execute on function public.guardar_avance(jsonb) to authenticated;
