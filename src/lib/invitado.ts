/** Progreso de quien estudia sin cuenta. Vive solo en este navegador. Las lecciones lo irán llenando (entrega 4). */
export interface Leccion { leccion: string; estado: 'empezada' | 'hecha'; mejor: number }
export interface Repaso { tipo: 'kana' | 'kanji' | 'palabra' | 'gramatica'; item: string; estado: number; dias_acierto: number; fallos: number; memoria: number; proxima: string | null }
export interface Progreso { lecciones: Leccion[]; items: Repaso[] }
const CLAVE = 'kotomichi:progreso';

export function leerInvitado(): Progreso {
  try {
    const p = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<Progreso> | null;
    return { lecciones: Array.isArray(p?.lecciones) ? p.lecciones : [], items: Array.isArray(p?.items) ? p.items : [] };
  } catch { return { lecciones: [], items: [] }; }
}
export function guardarInvitado(p: Progreso) { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ } }
export function borrarInvitado() { try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } }
