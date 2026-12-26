/**
 * Cuánto se recuerda cada cosa, en qué estado está y cuándo toca volver a verla.
 * La memoria se calcula con FSRS 6 (ts-fsrs, licencia MIT): `memoria` son los días en los que aún se recordaría 9 de cada 10 veces.
 * Lo mismo está escrito en la base de datos (`private.responder`), y una prueba comprueba que las dos cuentas salgan iguales.
 */
export type Modo = 'ja' | 'oido' | 'es';
/** Lo que se guarda de cada cosa. Los días son «AAAA-MM-DD». */
export interface Medida {
  estado: number; dias_acierto: number; fallos: number; memoria: number; proxima: string | null;
  dificultad?: number; ultimo?: string | null; fallado?: string | null;
  /** Se ha acertado escuchándola, o recordándola desde el español. */
  de_oido?: boolean; del_espanol?: boolean;
}
export const NIVELES = ['No aprendida', 'En curso', 'Casi aprendida', 'Aprendida'];

const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const FACTOR = 0.9 ** (-1 / W[20]) - 1;
const dos = (n: number) => Math.round(n * 100) / 100, entre = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
/** Dificultad de partida, de 1 a 10. `nota` es 1 al fallar y 3 al acertar. */
const parte = (nota: number) => W[4] - Math.exp((nota - 1) * W[5]) + 1;
const dificil = (d: number, nota: number) => entre(W[7] * parte(4) + (1 - W[7]) * (d - (W[6] * (nota - 3) * (10 - d)) / 9), 1, 10);

const DIA = 86400000;
export const sumar = (dia: string, n: number) => new Date(Date.parse(dia) + n * DIA).toISOString().slice(0, 10);
export const distancia = (de: string, a: string) => Math.round((Date.parse(a) - Date.parse(de)) / DIA);
/** El día en el reloj de quien estudia, no en el de Londres. */
export const diaDe = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Probabilidad de recordarlo ese día, de 0 a 1. */
export const recuerda = (memoria: number, dias: number) => (memoria > 0 ? (1 + (FACTOR * Math.max(0, dias)) / memoria) ** -W[20] : 0);

/** Hasta dónde llega con lo que lleva. Cada estado pide también lo del anterior. */
function alcanza(m: Medida) {
  if (m.dias_acierto >= 5 && m.de_oido && m.del_espanol && m.memoria >= 21) return 3;
  if (m.dias_acierto >= 3 && m.de_oido && m.memoria >= 7) return 2;
  return m.dias_acierto > 0 ? 1 : 0;
}
/** Días hasta la próxima vez. Al principio se vuelve pronto aunque la cuenta diga más: 1 día, 3, una semana y tres semanas. */
export const espera = (m: Medida) => entre(Math.round(m.memoria), 1, m.dias_acierto < 2 ? 1 : m.dias_acierto === 2 ? 3 : m.estado < 2 ? 7 : m.estado < 3 ? 21 : 180);

/** Apunta una respuesta. La memoria cuenta la primera respuesta de cada día, y en un día se baja un estado como mucho. */
export function responder<T extends Medida>(antes: T, { dia, bien, modo = 'ja' }: { dia: string; bien: boolean; modo?: Modo }): T {
  const hoy = antes.ultimo && antes.ultimo > dia ? antes.ultimo : dia, primera = antes.ultimo !== hoy, m = { ...antes };
  const s = antes.memoria, d = antes.dificultad || parte(3), nueva = !(s > 0), r = recuerda(s, antes.ultimo ? distancia(antes.ultimo, hoy) : 0);
  if (bien) {
    if (primera) {
      m.memoria = nueva ? W[2] : s * (1 + Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp((1 - r) * W[10]) - 1));
      m.dificultad = nueva ? parte(3) : dificil(d, 3);
      m.dias_acierto++;
    }
    m.dias_acierto = Math.max(1, m.dias_acierto);
    if (modo === 'oido') m.de_oido = true;
    if (modo === 'es') m.del_espanol = true;
  } else {
    m.fallos++;
    if (antes.fallado !== hoy) {
      m.memoria = nueva ? W[0] : primera ? Math.min(s, W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp((1 - r) * W[14])) : Math.min(s, s ** (1 - W[19]) * Math.exp(W[17] * (W[18] - 2)));
      m.dificultad = nueva ? parte(1) : dificil(d, 1);
      if (m.estado > 1) m.estado--;
      m.fallado = hoy;
    }
  }
  m.ultimo = hoy; m.memoria = dos(entre(m.memoria, 0.1, 36500)); m.dificultad = dos(entre(m.dificultad || d, 1, 10));
  // Lo que se ha fallado hoy vuelve mañana y hoy ya no sube, aunque después salga bien
  if (m.fallado === hoy) { m.estado = Math.max(m.estado, Math.min(1, m.dias_acierto)); m.proxima = sumar(hoy, 1); }
  else { m.estado = Math.max(m.estado, alcanza(m)); m.proxima = sumar(hoy, espera(m)); }
  return m;
}

/** Qué le falta para subir, dicho en pocas palabras. */
export function falta(m: Medida): string {
  if (m.estado >= 3) return 'Ya la sabes. Volverá de vez en cuando para que no se olvide.';
  if (m.estado < 1) return 'Acierta una vez y pasará a «En curso».';
  const [dias, prueba, que, cuanto] = m.estado === 1 ? [3, m.de_oido, 'acertarla de oído', 7] : [5, m.del_espanol, 'recordarla desde el español', 21];
  const faltan = dias - m.dias_acierto, cosas = [...(faltan > 0 ? [`acertar en ${faltan} ${faltan === 1 ? 'día más' : 'días más'}`] : []), ...(prueba ? [] : [que])];
  // Con todo hecho, solo queda que aguante más tiempo en la memoria
  if (!cosas.length) cosas.push(m.memoria < cuanto ? 'recordarla durante más tiempo' : 'acertarla en el próximo repaso');
  return `Para «${NIVELES[m.estado + 1]}» falta ${cosas.join(' y ')}.`;
}
