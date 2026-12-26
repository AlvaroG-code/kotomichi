/**
 * El silabario básico. El orden de aprendizaje lo marca cada lección; aquí va el de la tabla tradicional.
 * `truco` es una ayuda original para recordar la forma.
 */
export interface Kana { hira: string; kata: string; lee: string; truco: string; ojo?: string }
const k = (hira: string, kata: string, lee: string, truco: string, ojo?: string): Kana => ({ hira, kata, lee, truco, ojo });

/** De arriba abajo y columna a columna; `null` es un hueco de la tabla. */
export const TABLA: (Kana | null)[] = [
  k('あ', 'ア', 'a', 'Una cruz y un lazo que la rodea: un regalo atado. ¡Ah, qué bien!'),
  k('い', 'イ', 'i', 'Dos trazos cara a cara, como las dos íes de «sí, sí».'),
  k('う', 'ウ', 'u', 'Una oreja con una gota encima: «¿uh?».', 'La «u» japonesa se dice sin sacar los labios.'),
  k('え', 'エ', 'e', 'Alguien que corre con el pañuelo al viento: ¡eh, espera!'),
  k('お', 'オ', 'o', 'Como あ, pero con una pelota que se escapa arriba a la derecha: ¡oh!'),
  k('か', 'カ', 'ka', 'Alguien de lado que da una patada, y una chispa que salta: ¡ka!'),
  k('き', 'キ', 'ki', 'Una llave antigua con dos dientes. Llave en inglés es «key».'),
  k('く', 'ク', 'ku', 'El pico abierto de un cuco: ¡cucú!'),
  k('け', 'ケ', 'ke', 'Un palo y, al lado, una espada clavada. ¿Qué hace ahí?'),
  k('こ', 'コ', 'ko', 'Dos cojines, uno encima del otro.'),
  k('さ', 'サ', 'sa', 'Como き, pero con un solo travesaño: a la llave se le ha salido un diente.'),
  k('し', 'シ', 'shi', 'Un anzuelo. Silencio, que se espantan los peces: «shi».', 'Suena como cuando pides silencio, no como «si».'),
  k('す', 'ス', 'su', 'Un columpio con un nudo en la cuerda, que baja con un susurro.', 'En です la «u» casi no se oye: «des».'),
  k('せ', 'セ', 'se', 'Una boca con un diente grande: se sonríe.'),
  k('そ', 'ソ', 'so', 'Un zigzag que cae y se curva, como el vapor de una sopa.'),
  k('た', 'タ', 'ta', 'Una «t» y, a su lado, una «a» muy abierta: ta.'),
  k('ち', 'チ', 'chi', 'Parece un 5: cinco chicos en fila.', 'No la confundas con さ, que mira hacia el otro lado.'),
  k('つ', 'ツ', 'tsu', 'La ola de un tsunami.', 'Es como «zz» en «pizza»: ts-u.'),
  k('て', 'テ', 'te', 'Una mano con la palma abierta. «Mano» en japonés es て.'),
  k('と', 'ト', 'to', 'El dedo gordo del pie con una espina clavada. ¡Toma dolor!'),
  k('な', 'ナ', 'na', 'Una cruz, una gota y un lazo: un nudo que nadie desata.'),
  k('に', 'ニ', 'ni', 'Una pared y dos baldas. Ni una más.'),
  k('ぬ', 'ヌ', 'nu', 'Dos palillos que enrollan fideos, con un nudo al final.', 'El nudo del final la distingue de め.'),
  k('ね', 'ネ', 'ne', 'Un gato junto a un poste, con la cola hecha un rizo. «Gato» es ねこ.', 'El rizo del final la distingue de わ.'),
  k('の', 'ノ', 'no', 'Una señal de prohibido: no.'),
  k('は', 'ハ', 'ha', 'Un poste y alguien que se ríe a su lado: ja, ja.', 'Como partícula se escribe は, pero suena «wa».'),
  k('ひ', 'ヒ', 'hi', 'Una sonrisa muy ancha: ji, ji.'),
  k('ふ', 'フ', 'fu', 'El monte Fuji echando humo.', 'Se sopla entre los labios, sin morderlos como en la «f» española.'),
  k('へ', 'ヘ', 'he', 'Una colina bajita. Arriba del todo: ¡jeee!'),
  k('ほ', 'ホ', 'ho', 'Como は, pero con un techo encima: jo, jo, dice alguien junto a la chimenea.'),
  k('ま', 'マ', 'ma', 'Dos travesaños y un lazo: el delantal de mamá.'),
  k('み', 'ミ', 'mi', 'Un 21 escrito con prisa: mi número de la suerte.'),
  k('む', 'ム', 'mu', 'Una vaca con el rabo en alto: muuu.'),
  k('め', 'メ', 'me', 'Un ojo cerrado con su pestaña. «Ojo» en japonés es め.', 'No lleva nudo al final: eso es ぬ.'),
  k('も', 'モ', 'mo', 'Un anzuelo し con dos gusanos: pescas mogollón.'),
  k('や', 'ヤ', 'ya', 'Un yak de lado, con los cuernos arriba.'), null, k('ゆ', 'ユ', 'yu', 'Un pez que se muerde la cola en un balneario. «Agua caliente» es ゆ.'), null,
  k('よ', 'ヨ', 'yo', 'Un yoyó colgado de su cuerda.'),
  k('ら', 'ラ', 'ra', 'Una rana sentada, con la barriga redonda.', 'La «r» es siempre suave, como en «pera», aunque vaya al principio.'),
  k('り', 'リ', 'ri', 'Dos juncos a la orilla del río.'),
  k('る', 'ル', 'ru', 'Una carretera con curvas que acaba en una rueda.', 'Acaba en rueda; ろ, no.'),
  k('れ', 'レ', 're', 'Como わ, pero con la punta hacia fuera: el rey estira la pierna.'),
  k('ろ', 'ロ', 'ro', 'Como る, pero la rueda se ha roto.'),
  k('わ', 'ワ', 'wa', 'Un poste y una panza redonda. Guau, qué barriga.'), null, null, null,
  k('を', 'ヲ', 'o', 'Alguien que mete el pie en un charco: ¡oh, no!', 'Suena igual que お. Solo se usa para marcar aquello que recibe la acción.'),
  k('ん', 'ン', 'n', 'Una «n» escrita deprisa.', 'Ocupa su propio tiempo: ni-ho-n son tres golpes.'), null, null, null, null,
];
export const KANA = TABLA.filter((x): x is Kana => !!x);
export const kanaDe = (hira: string) => KANA.find((x) => x.hira === hira);
