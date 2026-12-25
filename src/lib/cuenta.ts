/** La pantalla «Mi cuenta»: entrar, cambiar el perfil, guardar el progreso de invitado, descargar los datos y borrar la cuenta. */
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { CLAVE_PUBLICA, URL_DATOS } from '../data/cuentas';
import { borrarInvitado, leerInvitado } from './invitado';
import { alEntrar } from './viaje';

interface Perfil { alias: string | null; avatar: string; visible: boolean; invitado_importado: string | null }
let cliente: Promise<SupabaseClient> | undefined;
/** Se descarga solo al abrir esta pantalla y se crea una vez por visita. */
const conectar = () => (cliente ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(URL_DATOS, CLAVE_PUBLICA, { auth: { flowType: 'pkce', storageKey: 'kotomichi:sesion' } })).catch((e) => { cliente = undefined; throw e; }));

const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

alEntrar('[data-cuenta]', (el, vida) => {
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, aviso = $('[data-aviso]');
  const decir = (texto: string, mal = false) => { aviso.textContent = texto; aviso.classList.toggle('mal', mal); };
  const ver = (cual: 'cargando' | 'fuera' | 'dentro') => { for (const p of el.querySelectorAll<HTMLElement>('[data-parte]')) p.hidden = p.dataset.parte !== cual; };
  const escuchar = { signal: vida };
  let db: SupabaseClient, quien: User | null = null;

  /** Evita pulsar dos veces y cuenta lo que ha fallado con palabras normales. */
  const hacer = async (boton: HTMLButtonElement, f: () => Promise<void>) => {
    if (boton.disabled) return;
    boton.disabled = true; decir('');
    try { await f(); } catch (e) {
      const { code, status } = e as { code?: string; status?: number };
      decir(code === '23505' ? 'Ese alias ya lo tiene otra persona. Prueba con otro.'
        : code === '23514' ? 'Ese alias no vale. Usa de 3 a 20 letras o números, sin espacios.'
        : status === 429 ? 'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.'
        : 'No se ha podido hacer. Comprueba tu conexión y vuelve a probar.', true);
    } finally { boton.disabled = false; }
  };
  const bien = (r: { data: unknown; error: unknown }) => { if (r.error) throw r.error; return r.data; };

  const pintar = (p: Perfil) => {
    const f = $<HTMLFormElement>('[data-perfil]');
    (f.elements.namedItem('alias') as HTMLInputElement).value = p.alias ?? '';
    (f.elements.namedItem('avatar') as RadioNodeList).value = p.avatar;
    (f.elements.namedItem('visible') as HTMLInputElement).checked = p.visible;
    const { lecciones, items } = leerInvitado(), caja = $('[data-invitado]');
    caja.hidden = !!p.invitado_importado || !(lecciones.length + items.length);
    $('[data-hay]').textContent = `${cuantos(lecciones.length, 'lección', 'lecciones')} y ${cuantos(items.length, 'repaso', 'repasos')}`;
  };

  const entrar = async (u: User | null) => {
    if (vida.aborted) return;
    quien = u;
    if (!u) { ver('fuera'); return; }
    const p = bien(await db.from('profiles').select('alias, avatar, visible, invitado_importado').eq('id', u.id).maybeSingle()) as Perfil | null;
    if (vida.aborted) return;
    // La cuenta se borró desde otro dispositivo y aquí quedaba la sesión
    if (!p) { await db.auth.signOut({ scope: 'local' }); quien = null; ver('fuera'); return; }
    $('[data-correo]').textContent = u.email ?? '';
    pintar(p); ver('dentro');
  };

  const mayor = $<HTMLInputElement>('[name=edad]');
  const vuelta = () => ({ redirectTo: location.origin + location.pathname });
  const permitido = () => { if (mayor.checked) return true; decir('Marca la casilla de la edad y la privacidad para seguir.', true); mayor.focus(); return false; };
  $('[data-google]').addEventListener('click', (e) => { if (permitido()) void hacer(e.currentTarget as HTMLButtonElement, async () => { bien(await db.auth.signInWithOAuth({ provider: 'google', options: vuelta() })); }); }, escuchar);
  el.querySelector('[data-por-correo]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!permitido()) return;
    const f = e.currentTarget as HTMLFormElement, email = (f.elements.namedItem('correo') as HTMLInputElement).value.trim();
    void hacer(f.querySelector('button')!, async () => { bien(await db.auth.signInWithOtp({ email, options: { emailRedirectTo: vuelta().redirectTo } })); decir('Te hemos enviado un enlace para entrar. Ábrelo en este mismo navegador.'); });
  }, escuchar);

  $('[data-perfil]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement, d = new FormData(f), alias = String(d.get('alias')).trim() || null, visible = d.has('visible');
    if (visible && !alias) { decir('Para salir en la clasificación necesitas un alias.', true); (f.elements.namedItem('alias') as HTMLElement).focus(); return; }
    void hacer(f.querySelector('button')!, async () => { pintar(bien(await db.from('profiles').update({ alias, visible, avatar: d.get('avatar'), zona: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid' }).eq('id', quien!.id).select('alias, avatar, visible, invitado_importado').single()) as Perfil); decir('Perfil guardado.'); });
  }, escuchar);

  $('[data-importar]').addEventListener('click', (e) => void hacer(e.currentTarget as HTMLButtonElement, async () => {
    const r = bien(await db.rpc('importar_invitado', { datos: leerInvitado() })) as { importado: boolean };
    if (r.importado) borrarInvitado();
    $('[data-invitado]').hidden = true;
    decir(r.importado ? 'Tu progreso ya está en tu cuenta.' : 'Esta cuenta ya guardó antes un progreso sin registrar, y solo se puede hacer una vez.', !r.importado);
  }), escuchar);

  $('[data-descargar]').addEventListener('click', (e) => void hacer(e.currentTarget as HTMLButtonElement, async () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(bien(await db.rpc('mis_datos')), null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'kotomichi-mis-datos.json' });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    decir('Descarga lista.');
  }), escuchar);

  $('[data-salir]').addEventListener('click', (e) => void hacer(e.currentTarget as HTMLButtonElement, async () => { await db.auth.signOut({ scope: 'local' }); await entrar(null); decir('Has salido de tu cuenta.'); }), escuchar);

  $('[data-borrar]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement, campo = f.elements.namedItem('confirmar') as HTMLInputElement;
    if (campo.value.trim().toUpperCase() !== 'BORRAR') { decir('Escribe BORRAR para confirmarlo.', true); campo.focus(); return; }
    void hacer(f.querySelector('button')!, async () => { bien(await db.rpc('borrar_cuenta')); await db.auth.signOut({ scope: 'local' }).catch(() => {}); f.reset(); await entrar(null); decir('Tu cuenta y tu progreso se han borrado.'); });
  }, escuchar);

  const falla = new URLSearchParams(location.search).get('error');
  void (async () => {
    try {
      db = await conectar();
      await entrar((await db.auth.getSession()).data.session?.user ?? null);
      if (falla) { history.replaceState(history.state, '', location.pathname); decir('No se ha podido entrar. Vuelve a probar.', true); }
    } catch { if (vida.aborted) return; $('[data-parte=cargando]').textContent = 'No se ha podido conectar con las cuentas. Comprueba tu conexión y recarga la página.'; }
  })();
});
