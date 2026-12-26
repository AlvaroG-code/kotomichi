/** Lecciones Extra de la sección 1: opcionales, cortas y por gusto. No cuentan para avanzar ni para el examen. */
import { extra } from './repartir';

export const EXTRAS1 = [
  extra(1, 1, 3, {
    titulo: 'あ お い こ', nombre: 'Kana que se confunden', dibujo: 'dibujos/lupa', logro: 'distinguir los kana que se parecen', momento: 'manana',
    fichas: { titulo: 'Cuatro parejas engañosas', lista: [
      { ja: 'あ お', es: 'a / o', nota: 'お lleva un punto suelto arriba, a la derecha. あ no.' },
      { ja: 'い こ', es: 'i / ko', nota: 'い está de pie, con dos trazos verticales. こ está tumbado.' },
      { ja: 'く し', es: 'ku / shi', nota: 'く es un pico, como el de un pájaro. し es un anzuelo.' },
      { ja: 'た な', es: 'ta / na', nota: 'な acaba en un lazo. En た caben dos rayas sueltas.' },
    ] },
    practica: [
      { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['お', 'o'], ['あ', 'a'], ['な', 'na'], ['た', 'ta']], porque: 'El punto de お y el lazo de な son la clave.', mide: ['お', 'あ', 'な', 'た'] },
      { t: 'elegir', pide: '¿Cuál es «ko»?', opciones: ['こ', 'い', 'く'], porque: 'こ son dos rayas tumbadas.', mide: ['こ'] },
      { t: 'elegir', pide: '¿Cómo se lee?', ja: 'し', opciones: ['shi', 'ku', 'ko'], porque: 'El anzuelo es し.', mide: ['し'] },
      { t: 'elegir', pide: '¿Cuál es «o»?', opciones: ['お', 'あ', 'え'], porque: 'Busca el punto suelto de arriba.', mide: ['お'] },
      { t: 'elegir', pide: '¿Cómo se lee?', ja: 'く', opciones: ['ku', 'shi', 'i'], porque: 'El pico de pájaro es く.', mide: ['く'] },
      { t: 'elegir', pide: '¿Cuál es «na»?', opciones: ['な', 'た', 'は'], porque: 'な es la del lazo.', mide: ['な'] },
    ],
  }),
  extra(1, 2, 6, {
    titulo: 'わんわん にゃあ', nombre: 'Las voces de los animales', dibujo: 'dibujos/rana', logro: 'imitar a seis animales en japonés', momento: 'tarde',
    fichas: { titulo: 'Seis animales y su voz', lista: [
      { ja: 'わんわん', es: 'el perro' }, { ja: 'にゃあ', es: 'el gato' }, { ja: 'けろけろ', es: 'la rana' },
      { ja: 'ちゅんちゅん', es: 'el gorrión' }, { ja: 'もうもう', es: 'la vaca' }, { ja: 'ぶうぶう', es: 'el cerdo' },
    ] },
    compara: { es: 'Guau, guau', ja: 'わんわん', texto: 'Cada idioma oye a los animales a su manera. En japonés hay cientos de palabras así, y no solo para animales: también para la lluvia, los pasos o el silencio.' },
    practica: [
      { t: 'parejas', pide: 'Une cada voz con su animal', pares: [['わんわん', 'perro'], ['にゃあ', 'gato'], ['けろけろ', 'rana'], ['ちゅんちゅん', 'gorrión'], ['ぶうぶう', 'cerdo']], porque: 'Léelas en voz alta y se parecen más de lo que crees.', mide: ['わ', 'ん', 'け', 'ろ'] },
      { t: 'elegir', pide: 'Mimi, la gata del centro, tiene hambre. ¿Qué dice?', opciones: ['にゃあ', 'わんわん', 'けろけろ'], porque: 'にゃあ es nuestro «miau».' },
      { t: 'elegir', pide: 'Estás junto a un estanque de noche. ¿Qué oyes?', opciones: ['けろけろ', 'もうもう', 'ちゅんちゅん'], porque: 'けろけろ es el croar de las ranas.', mide: ['け', 'ろ'] },
      { t: 'armar', es: 'La voz del perro', ja: 'わんわん', sobran: ['け', 'ろ'], porque: 'わん dos veces: わんわん.', mide: ['わ', 'ん'] },
      { t: 'elegir', pide: 'Te despierta un pájaro en la ventana. ¿Qué oyes?', opciones: ['ちゅんちゅん', 'もうもう', 'ぶうぶう'], porque: 'ちゅんちゅん es el gorrión.' },
      { t: 'elegir', pide: '¿Qué animal es?', ja: 'もうもう', opciones: ['La vaca', 'El cerdo', 'La rana'], porque: 'もう es casi nuestro «mu».', mide: ['も', 'う'] },
    ],
    hablar: { pide: 'Haz de perro y de gato en japonés. Sin vergüenza.', modelo: [{ ja: 'わんわん', es: 'Guau, guau.' }, { ja: 'にゃあ', es: 'Miau.' }] },
    cultura: { titulo: 'Sonidos dibujados', texto: 'En los mangas estas palabras se dibujan a lo grande, como parte de la escena. Cuando veas letras enormes en una viñeta, casi siempre son un sonido.' },
  }),
  extra(1, 3, 8, {
    titulo: 'なまむぎ なまごめ', nombre: 'Trabalenguas', dibujo: 'dibujos/huevos', logro: 'decir un trabalenguas japonés', momento: 'ocaso',
    fichas: { titulo: 'Dos clásicos', lista: [
      { ja: 'なまむぎ なまごめ なまたまご', es: 'trigo crudo, arroz crudo, huevo crudo', nota: 'なま es «crudo» y se repite tres veces.' },
      { ja: 'すもも-も もも-も もも-の うち', es: 'las ciruelas y los melocotones son todos melocotones', nota: 'Dos de las piezas ya las conoces: も es «también» y の une.' },
    ] },
    practica: [
      { t: 'ordenar', es: 'Trigo crudo, arroz crudo, huevo crudo', ja: 'なまむぎ なまごめ なまたまご', porque: 'むぎ, こめ y たまご: trigo, arroz y huevo.', mide: ['な', 'ま'] },
      { t: 'elegir', pide: '¿Qué significa «なま»?', opciones: ['Crudo', 'Huevo', 'También'], porque: 'Es la parte que se repite.', mide: ['な', 'ま'] },
      { t: 'elegir', pide: 'En «すももも», ¿qué hace la última も?', opciones: ['Significa «también»', 'Significa «ciruela»', 'Hace una pregunta'], porque: 'すもも es «ciruela» y la も que sobra es la pieza que ya conoces.', mide: ['も'] },
      { t: 'elegir', pide: 'Si なまたまご es «huevo crudo», ¿qué es たまご?', opciones: ['Huevo', 'Crudo', 'Arroz'], porque: 'Quitas なま, «crudo», y queda たまご, «huevo».', mide: ['た', 'ま'] },
      { t: 'armar', es: 'Melocotones o ciruelas: di «ciruela»', ja: 'すもも', sobran: ['ま', 'な'], porque: 'もも es melocotón y すもも, ciruela.', mide: ['す', 'も'] },
    ],
    hablar: { pide: 'Dilo despacio, golpe a golpe. Luego, tres veces seguidas y cada vez más rápido.', modelo: [{ ja: 'なまむぎ なまごめ なまたまご', es: 'Trigo crudo, arroz crudo, huevo crudo.' }] },
    cultura: { titulo: 'はやくちことば', texto: 'Así se llaman los trabalenguas: «palabras de boca rápida». Los locutores de radio y los actores los usan para calentar la voz.' },
  }),
];
