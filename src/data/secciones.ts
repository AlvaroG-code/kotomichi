/**
 * Las ocho secciones del camino. Los totales del curso son una estimación:
 * no existe una lista oficial de vocabulario, kanji ni gramática del N5.
 */
export interface Seccion {
  numero: number;
  id: string;
  /** Título en japonés y su lectura en hiragana. */
  titulo: string;
  lectura: string;
  nombre: string;
  /** Lo que el alumno sabrá hacer al terminar. */
  logro: string;
  contenido: string;
  mision: string;
}

export const secciones: readonly Seccion[] = [
  {
    numero: 1, id: 'encuentros', titulo: '出会い', lectura: 'であい', nombre: 'Encuentros',
    logro: 'Saludar y decir quién eres',
    contenido: 'Saludos, tu nombre, de dónde eres y a qué te dedicas. Los primeros hiragana.',
    mision: 'Presentarte en un intercambio de idiomas',
  },
  {
    numero: 2, id: 'compras', titulo: '買い物', lectura: 'かいもの', nombre: 'Compras',
    logro: 'Preguntar precios y comprar',
    contenido: 'Números, precios, la hora y señalar cosas. Empieza el katakana y llegan los primeros kanji.',
    mision: 'Comprar en una tienda de barrio',
  },
  {
    numero: 3, id: 'cada-dia', titulo: '毎日', lectura: 'まいにち', nombre: 'Cada día',
    logro: 'Contar tu rutina y quedar con alguien',
    contenido: 'Verbos en forma amable, partículas de acción, días de la semana e invitaciones.',
    mision: 'Quedar con una persona el fin de semana',
  },
  {
    numero: 4, id: 'la-ciudad', titulo: '町', lectura: 'まち', nombre: 'La ciudad',
    logro: 'Orientarte y llegar a un sitio',
    contenido: 'Qué hay y dónde está, transporte, direcciones y puntos cardinales.',
    mision: 'Llegar a un lugar con un plano',
  },
  {
    numero: 5, id: 'gustos', titulo: '好き', lectura: 'すき', nombre: 'Gustos',
    logro: 'Describir, opinar y contar lo que hiciste',
    contenido: 'Los dos tipos de adjetivo, gustos y deseos, y el pasado.',
    mision: 'Contar un viaje',
  },
  {
    numero: 6, id: 'conectar', titulo: 'つなぐ', lectura: 'つなぐ', nombre: 'Conectar',
    logro: 'Pedir ayuda y permiso',
    contenido: 'La forma て para pedir, encadenar acciones y decir qué estás haciendo. La familia.',
    mision: 'Pedir ayuda y permiso en una casa',
  },
  {
    numero: 7, id: 'hablar-natural', titulo: '普通', lectura: 'ふつう', nombre: 'Hablar natural',
    logro: 'Entender y usar el habla entre amigos',
    contenido: 'Las formas sencillas del verbo y cuándo dejar de lado la forma amable.',
    mision: 'Charlar con un amigo',
  },
  {
    numero: 8, id: 'el-paso', titulo: '峠', lectura: 'とうげ', nombre: 'El paso',
    logro: 'Presentarte al N5 sabiendo a qué vas',
    contenido: 'Repaso de todo el camino, estrategia y dos simulacros con los tiempos del examen.',
    mision: 'Un simulacro completo',
  },
];
