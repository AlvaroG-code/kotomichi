/** Conexión con la base de datos. Se descarga solo cuando hace falta y se crea una vez por visita. */
import type { SupabaseClient } from '@supabase/supabase-js';
import { abiertas, CLAVE_PUBLICA, URL_DATOS } from '../data/cuentas';
const SESION = 'kotomichi:sesion';
let cliente: Promise<SupabaseClient> | undefined;
export const conectar = () => (cliente ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(URL_DATOS, CLAVE_PUBLICA, { auth: { flowType: 'pkce', storageKey: SESION } })).catch((e) => { cliente = undefined; throw e; }));
/** Mira si hay una sesión guardada, sin descargar nada. */
export const conSesion = () => { try { return abiertas && !!localStorage.getItem(SESION); } catch { return false; } };
