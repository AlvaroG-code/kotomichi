import type { Aviso, Cual, Motor } from './motor';
/** Crea el motor que toca. Cada uno se descarga solo si hace falta. */
export const crearMotor = async (cual: Cual, canvas: HTMLCanvasElement, avisar: (a: Aviso) => void): Promise<Motor> =>
  (cual === 'mundo' ? (await import('./escena')).crearMundo : (await import('./vitrina')).crearVitrina)(canvas, avisar);
