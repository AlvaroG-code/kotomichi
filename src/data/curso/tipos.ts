/**
 * Cómo se escribe un tema y cómo queda cada lección.
 * En las frases japonesas, el espacio separa lo que se ve separado y el guion une piezas que van juntas: «わたし-は サラ-です。».
 * Así el programa sabe qué palabras hay dentro y puede comprobar que ya se han visto.
 */
export type Quien = 'sara' | 'ken' | 'mori' | 'yui' | 'luis';
export const NOMBRES: Record<Quien, string> = { sara: 'Sara', ken: 'Ken', mori: 'Señora Mori', yui: 'Yui', luis: 'Luis' };
export interface Frase { ja: string; es: string }
export interface Linea extends Frase { quien: Quien }
/** Cada momento del vídeo: lo que se ve y lo que dice la voz. `marca` es la pieza que salta. */
export interface Plano { voz: string; ja?: string; es?: string; marca?: string; quien?: Quien; tacha?: boolean }
/** `antes` marca lo que se repasa de lecciones anteriores. */
interface Comun { porque: string; mide?: string[]; antes?: true; /** Qué se demuestra al acertarlo. Sin esto, sale del tipo de ejercicio. */ modo?: 'ja' | 'es' }
/** Un turno de una conversación: qué pasa, qué te dicen y qué puedes contestar. */
export interface Turno { pasa?: string; ja?: string; es?: string; opciones: string[]; pista: string }
export type Ejercicio =
  | ({ t: 'elegir'; pide: string; ja?: string; opciones: string[] } & Comun)
  | ({ t: 'parejas'; pide: string; pares: [ja: string, es: string][] } & Comun)
  | ({ t: 'ordenar'; es: string; ja: string; /** Otro orden que también es correcto. */ tambien?: string } & Comun)
  | ({ t: 'completar'; ja: string; es: string; opciones: string[] } & Comun)
  | ({ t: 'escribir'; es: string; ja: string } & Comun)
  | ({ t: 'armar'; es: string; ja: string; sobran: string[] } & Comun)
  | ({ t: 'charla'; pide: string; con: Quien; turnos: Turno[] } & Comun)
  | ({ t: 'oir'; ja: string; opciones: string[]; /** Quién lo dice. Sin esto, la voz de siempre. */ quien?: Quien } & Comun);
/** Un punto de gramática: una idea, una frase desmontada, dos ejemplos, el error típico y una pregunta para la práctica. */
export interface Punto {
  ancla: string; nombre: string; explica: string[]; ja: string; es: string;
  /** Las piezas de la frase, en su orden. `tipo` da el color: tema, marca (partículas), dato o cierre. */
  piezas: { ja: string; que: string; tipo: 'tema' | 'marca' | 'dato' | 'cierre' }[];
  ejemplos: Frase[]; ojo: { mal: string; bien: string; porque: string }; pregunta: Ejercicio;
}
/** Dónde pasa: elige el fondo y la hora. */
export interface Escena { momento: 'manana' | 'tarde' | 'ocaso' | 'noche'; cuenta: string; lineas: Linea[] }
/** Lo que se cuenta en un tema. Cada cosa va en una sola de sus lecciones. */
interface Contenido {
  video: { titulo: string; planos: Plano[] };
  ejemplos: Frase[];
  compara: { es: string; ja: string; texto: string };
  errores: { mal: string; bien: string; porque: string }[];
  oido: { palabras: string[]; texto: string };
  hablar: { pide: string; modelo: Frase[] };
  cultura: { titulo: string; texto: string };
}
/** Una lección corta dentro de un tema. Sin `logro`, vale el del tema. */
export interface Parte {
  titulo: string; nombre: string; logro?: string;
  /** El dibujo de su tarjeta, dentro de public/. */
  dibujo: string;
  /** Cuál de las escenas del tema se ve. */
  escena?: number;
  kana?: string[]; palabras?: string[]; con?: (keyof Contenido)[];
  /** En `elegir`, `completar` y `oir`, la primera opción es la buena: al mostrarlas se barajan. */
  practica: Ejercicio[];
  /** Las preguntas de pensar, que van al final. */
  reto?: Ejercicio[];
  gramatica?: Punto;
}
export interface Tema extends Contenido {
  id: number; titulo: string; nombre: string; logro: string;
  escenas: Escena[]; partes: Parte[];
  /** Con qué se ha contrastado. Nada se copia. */
  fuentes: string[];
}
export interface Leccion extends Partial<Contenido> {
  id: string; tema: number; titulo: string; nombre: string; logro: string; dibujo: string; momento: Escena['momento'];
  escena?: Escena; kana: string[]; palabras: string[]; practica: Ejercicio[]; segundos: number; minutos: number;
  gramatica?: Punto;
  /** Lo que se enseña en una lección Extra. */
  fichas?: { titulo: string; lista: { ja: string; es: string; nota?: string }[] };
  /** Número de Extra. Va detrás del tema `tema` y es opcional. */
  extra?: number;
}
