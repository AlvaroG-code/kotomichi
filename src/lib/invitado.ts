/** Progreso de quien estudia sin cuenta. Vive solo en este navegador. Lo llenan las lecciones y la pestaña de kana. */
export interface Leccion { leccion: string; estado: 'empezada' | 'hecha'; mejor: number }
export interface Repaso { tipo: 'kana' | 'kanji' | 'palabra' | 'gramatica'; item: string; estado: number; dias_acierto: number; fallos: number; memoria: number; proxima: string | null }
export interface Progreso { lecciones: Leccion[]; items: Repaso[] }
const CLAVE = 'kotomichi:progreso', DE_CUENTA = 'kotomichi:de-cuenta';
/** Este navegador empezó vacío con la cuenta abierta: todo lo que hay es de la cuenta y no hay nada que importar. */
export const esDeCuenta = () => { try { return !!localStorage.getItem(DE_CUENTA); } catch { return false; } };
export function marcarDeCuenta() { const p = leerInvitado(); if (!p.lecciones.length && !p.items.length) try { localStorage.setItem(DE_CUENTA, 'si'); } catch { /* sin almacenamiento */ } }

export function leerInvitado(): Progreso {
  try {
    const p = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<Progreso> | null;
    return { lecciones: Array.isArray(p?.lecciones) ? p.lecciones : [], items: Array.isArray(p?.items) ? p.items : [] };
  } catch { return { lecciones: [], items: [] }; }
}
export function guardarInvitado(p: Progreso) { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ } }
export function borrarInvitado() { try { localStorage.removeItem(CLAVE); localStorage.removeItem('kotomichi:pendiente'); localStorage.removeItem(DE_CUENTA); } catch { /* sin almacenamiento */ } }
