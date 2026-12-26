/**
 * Lo que se va aprendiendo. Se guarda siempre en este navegador y, si hay cuenta, también en ella.
 * Aquí se calcula al momento con las reglas de `memoria.ts`. En la cuenta lo vuelve a calcular el servidor, que es quien manda.
 */
import { conectar, conSesion } from './base';
import { guardarInvitado, leerInvitado, marcarDeCuenta, type Leccion, type Repaso } from './invitado';
import { diaDe, responder, sumar, type Modo } from './memoria';

const CLAVE = 'kotomichi:pendiente';
/** Las respuestas van de una en una y en orden. Sin `dia` son de una versión anterior de la web. */
interface Pendiente { lecciones: Leccion[]; items: { tipo: Repaso['tipo']; item: string; aciertos: number; fallos: number; dia?: string; modo?: Modo }[] }
const leerPendiente = (): Pendiente => { try { return JSON.parse(localStorage.getItem(CLAVE) ?? '') as Pendiente; } catch { return { lecciones: [], items: [] }; } };
const guardarPendiente = (p: Pendiente) => { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ } };

/** Solo en el ordenador de quien desarrolla: abrir una página con `?dias=1` la enseña como si fuera mañana. */
const saltados = () => { if (!import.meta.env.DEV) return 0; const p = new URLSearchParams(location.search).get('dias'); if (p !== null) sessionStorage.setItem('kotomichi:dias', p); return Number(sessionStorage.getItem('kotomichi:dias')) || 0; };
export const hoy = () => sumar(diaDe(new Date()), saltados());

const poner = (lista: Leccion[], l: Leccion) => {
  const ya = lista.find((x) => x.leccion === l.leccion);
  if (!ya) lista.push({ ...l });
  else { if (l.estado === 'hecha') ya.estado = 'hecha'; ya.mejor = Math.max(ya.mejor, l.mejor); }
};
export function avanzar(l: Leccion) {
  if (conSesion()) marcarDeCuenta();
  const p = leerInvitado(); poner(p.lecciones, l); guardarInvitado(p);
  if (conSesion()) { const q = leerPendiente(); poner(q.lecciones, l); guardarPendiente(q); }
}
export function anotar(tipo: Repaso['tipo'], item: string, bien: boolean, modo: Modo = 'ja') {
  if (conSesion()) marcarDeCuenta();
  const p = leerInvitado(), dia = hoy(), i = p.items.findIndex((x) => x.tipo === tipo && x.item === item);
  const r = responder<Repaso>(i < 0 ? { tipo, item, estado: 0, dias_acierto: 0, fallos: 0, memoria: 0, proxima: null } : p.items[i], { dia, bien, modo });
  if (i < 0) p.items.push(r); else p.items[i] = r;
  guardarInvitado(p);
  if (!conSesion()) return;
  const q = leerPendiente(); q.items.push({ tipo, item, aciertos: bien ? 1 : 0, fallos: bien ? 0 : 1, dia, modo }); guardarPendiente(q);
}
export const estadoDe = (tipo: Repaso['tipo'], items = leerInvitado().items) => { const m = new Map(items.filter((x) => x.tipo === tipo).map((x) => [x.item, x.estado])); return (item: string) => m.get(item); };
export const kanaSabidos = () => new Set(leerInvitado().items.filter((x) => x.tipo === 'kana' && x.estado > 0).map((x) => x.item));
export const lecciones = () => new Map(leerInvitado().lecciones.map((l) => [l.leccion, l]));

/** Trae lo de la cuenta a este navegador, sin perder lo que ya hubiera. */
export async function bajar() {
  if (!conSesion()) return;
  // Con «*» también funciona si a la base de datos le falta aplicar la última migración
  const db = await conectar(), [l, i] = await Promise.all([db.from('lesson_progress').select('leccion, estado, mejor'), db.from('item_state').select('*')]);
  if (l.error || i.error) return;
  marcarDeCuenta();
  const p = leerInvitado(), sin = new Set(leerPendiente().items.map((x) => `${x.tipo} ${x.item}`));
  for (const x of l.data as Leccion[]) poner(p.lecciones, x);
  for (const { user_id: _, actualizado: __, ...x } of i.data as (Repaso & { user_id?: string; actualizado?: string })[]) {
    const ya = p.items.findIndex((y) => y.tipo === x.tipo && y.item === x.item);
    if (ya < 0) p.items.push(x);
    // Manda la cuenta, menos en lo que aún no se le ha podido enviar
    else if (x.ultimo ? !sin.has(`${x.tipo} ${x.item}`) : x.estado > p.items[ya].estado) p.items[ya] = x;
  }
  guardarInvitado(p);
}
const TANDA = 400;
/** Envía a la cuenta lo que falte. Si no hay conexión, se queda guardado y se vuelve a intentar al acabar la siguiente lección o repaso. */
export async function subir() {
  if (!conSesion()) return;
  const db = await conectar(); let algo = false;
  for (let q = leerPendiente(); q.lecciones.length + q.items.length; q = leerPendiente()) {
    const datos = { lecciones: q.lecciones, items: q.items.slice(0, TANDA) }, { error } = await db.rpc('guardar_avance', { datos });
    if (error) return;
    // Se quita solo lo enviado: mientras tanto se ha podido responder algo más
    const ahora = leerPendiente(), enviadas = new Set(datos.lecciones.map((l) => JSON.stringify(l)));
    guardarPendiente({ lecciones: ahora.lecciones.filter((l) => !enviadas.has(JSON.stringify(l))), items: ahora.items.slice(datos.items.length) }); algo = true;
  }
  if (algo) await bajar();
}
