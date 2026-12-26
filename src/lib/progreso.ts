/**
 * Lo que se va aprendiendo. Se guarda siempre en este navegador y, si hay cuenta, también en ella.
 * Por ahora una cosa pasa de «no aprendida» a «en curso» al acertarla. El resto de estados llega con el repaso diario (entrega 5).
 */
import { conectar, conSesion } from './base';
import { guardarInvitado, leerInvitado, marcarDeCuenta, type Leccion, type Repaso } from './invitado';

const CLAVE = 'kotomichi:pendiente';
interface Pendiente { lecciones: Leccion[]; items: { tipo: Repaso['tipo']; item: string; aciertos: number; fallos: number }[] }
const leerPendiente = (): Pendiente => { try { return JSON.parse(localStorage.getItem(CLAVE) ?? '') as Pendiente; } catch { return { lecciones: [], items: [] }; } };
const guardarPendiente = (p: Pendiente) => { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ } };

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
export function anotar(tipo: Repaso['tipo'], item: string, bien: boolean) {
  if (conSesion()) marcarDeCuenta();
  const p = leerInvitado();
  let r = p.items.find((x) => x.tipo === tipo && x.item === item);
  if (!r) p.items.push((r = { tipo, item, estado: 0, dias_acierto: 0, fallos: 0, memoria: 0, proxima: null }));
  if (bien) { r.estado = Math.max(r.estado, 1); r.dias_acierto = Math.max(r.dias_acierto, 1); } else r.fallos++;
  guardarInvitado(p);
  if (!conSesion()) return;
  const q = leerPendiente();
  let s = q.items.find((x) => x.tipo === tipo && x.item === item);
  if (!s) q.items.push((s = { tipo, item, aciertos: 0, fallos: 0 }));
  if (bien) s.aciertos++; else s.fallos++;
  guardarPendiente(q);
}
export const estadoDe = (tipo: Repaso['tipo'], items = leerInvitado().items) => { const m = new Map(items.filter((x) => x.tipo === tipo).map((x) => [x.item, x.estado])); return (item: string) => m.get(item); };
export const kanaSabidos = () => new Set(leerInvitado().items.filter((x) => x.tipo === 'kana' && x.estado > 0).map((x) => x.item));
export const lecciones = () => new Map(leerInvitado().lecciones.map((l) => [l.leccion, l]));

/** Trae lo de la cuenta a este navegador, sin perder lo que ya hubiera. */
export async function bajar() {
  if (!conSesion()) return;
  const db = await conectar(), [l, i] = await Promise.all([db.from('lesson_progress').select('leccion, estado, mejor'), db.from('item_state').select('tipo, item, estado, dias_acierto, fallos, memoria, proxima')]);
  if (l.error || i.error) return;
  marcarDeCuenta();
  const p = leerInvitado();
  for (const x of l.data as Leccion[]) poner(p.lecciones, x);
  for (const x of i.data as Repaso[]) { const ya = p.items.findIndex((y) => y.tipo === x.tipo && y.item === x.item); if (ya < 0) p.items.push(x); else if (x.estado >= p.items[ya].estado) p.items[ya] = x; }
  guardarInvitado(p);
}
/** Envía a la cuenta lo que falte. Si no hay conexión, se queda guardado y se vuelve a intentar al acabar la siguiente lección. */
export async function subir() {
  const q = leerPendiente();
  if (!conSesion() || !(q.lecciones.length + q.items.length)) return;
  const { error } = await (await conectar()).rpc('guardar_avance', { datos: q });
  if (!error) { guardarPendiente({ lecciones: [], items: [] }); await bajar(); }
}
