/** Día inventado para enseñar cómo será Inicio. */
export const HOY = {
  repaso: { tarjetas: 12, minutos: 4 },
  leccion: { numero: '1.1', titulo: 'おはよう', logro: 'Saludar a tus vecinos', minutos: 3 },
  /** Temas de la parada: los hechos y el total. */
  parada: { hechas: 0, total: 8 },
  meta: { llevas: 6, total: 10 },
  racha: 12,
  palabra: { lectura: 'ねこ', significado: 'gato' },
};
/** Saludos por la hora a la que empiezan. */
export const SALUDOS = [
  { desde: 5, momento: 'manana', ja: 'おはよう', es: 'Buenos días' },
  { desde: 12, momento: 'tarde', ja: 'こんにちは', es: 'Buenas tardes' },
  { desde: 18, momento: 'ocaso', ja: 'こんばんは', es: 'Buenas tardes' },
  { desde: 20, momento: 'noche', ja: 'こんばんは', es: 'Buenas noches' },
] as const;
