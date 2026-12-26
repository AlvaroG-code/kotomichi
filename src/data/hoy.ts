/** Lo primero que se ve en Inicio, hasta que se lee lo guardado. La meta y la racha son inventadas: llegan con la entrega 6. */
export const HOY = {
  leccion: { numero: '1.1', titulo: 'おはよう', logro: 'Saludar a tus vecinos', minutos: 3 },
  /** Temas de la parada: los hechos y el total. */
  parada: { hechas: 0, total: 8 },
  meta: { llevas: 6, total: 10 },
  racha: 12,
  palabra: { lectura: 'おはよう', significado: 'buenos días' },
};
/** Saludos por la hora a la que empiezan. */
export const SALUDOS = [
  { desde: 5, momento: 'manana', ja: 'おはよう', es: 'Buenos días' },
  { desde: 12, momento: 'tarde', ja: 'こんにちは', es: 'Buenas tardes' },
  { desde: 18, momento: 'ocaso', ja: 'こんばんは', es: 'Buenas tardes' },
  { desde: 20, momento: 'noche', ja: 'こんばんは', es: 'Buenas noches' },
] as const;
