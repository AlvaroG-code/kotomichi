/** Sección 1, 出会い Encuentros. Textos originales. En el japonés, la primera opción de cada ejercicio es la buena. */
import { GRAMATICA1 } from './gramatica1';
import { repartir } from './repartir';
import { RETOS1 } from './retos1';
import type { Tema } from './tipos';

const ACENTO = 'Acento: Kanjium y Wiktionary', TEMAS = 'Orden de temas: índice de Irodori A1, lecciones 1 a 4';

/** Ocho temas. Cada uno se reparte en lecciones cortas (`partes`), y sus retos están en `retos1.ts`. */
const BASE: Tema[] = [
  {
    id: 1, titulo: 'おはよう', nombre: 'Saludar a cualquier hora', logro: 'saludar y despedirme a cualquier hora',
    escenas: [{
      momento: 'manana', cuenta: 'Primer día de Sara en el barrio. Se cruza con su vecina por la mañana, con Ken por la tarde y con Yui de noche.',
      lineas: [
        { quien: 'mori', ja: 'おはようございます。', es: 'Buenos días.' }, { quien: 'sara', ja: 'おはようございます。', es: 'Buenos días.' },
        { quien: 'ken', ja: 'こんにちは。', es: 'Hola.' }, { quien: 'sara', ja: 'こんにちは。', es: 'Hola.' },
        { quien: 'yui', ja: 'こんばんは。', es: 'Buenas noches.' }, { quien: 'sara', ja: 'こんばんは。', es: 'Buenas noches.' }, { quien: 'yui', ja: 'またね。', es: 'Hasta luego.' },
      ],
    }],
    video: { titulo: 'El saludo depende de la hora', planos: [
      { voz: 'En japonés, el saludo cambia con la hora. Vamos a recorrer un día entero.' },
      { voz: 'Por la mañana, con un amigo, decimos ohayou.', ja: 'おはよう。', es: 'Buenos días.', quien: 'yui' },
      { voz: 'Con una vecina o un profesor añadimos gozaimasu. Es la parte que pone el respeto.', ja: 'おはようございます。', es: 'Buenos días.', marca: 'おはようございます', quien: 'mori' },
      { voz: 'Desde el mediodía, konnichiwa. Sirve de hola y de buenas tardes.', ja: 'こんにちは。', es: 'Hola.', quien: 'ken' },
      { voz: 'Cuando ya ha oscurecido, konbanwa. Es para llegar, no para irse.', ja: 'こんばんは。', es: 'Buenas noches.', quien: 'yui' },
      { voz: 'Y si alguien se va a dormir, oyasuminasai.', ja: 'おやすみなさい。', es: 'Que descanses.', quien: 'mori' },
      { voz: 'Fíjate en el ritmo: cada kana dura un golpe. O, ha, yo, u. Son cuatro.', ja: 'おはよう。', es: 'Cuatro golpes.', marca: 'おはよう' },
      { voz: 'Ya tienes un saludo para cada momento del día.' },
    ] },
    ejemplos: [
      { ja: 'おはよう。', es: 'Buenos días. (a un amigo)' }, { ja: 'もり-さん、 おはようございます。', es: 'Buenos días, señora Mori.' },
      { ja: 'こんにちは。', es: 'Hola. / Buenas tardes.' }, { ja: 'こんばんは。', es: 'Buenas noches. (al llegar)' }, { ja: 'おやすみなさい。', es: 'Buenas noches. (al dormir)' },
    ],
    compara: { es: 'Buenas noches', ja: 'こんばんは。 おやすみなさい。', texto: 'En español usamos «buenas noches» para llegar y para despedirnos. En japonés son dos frases distintas: こんばんは al llegar y おやすみなさい al irse a dormir.' },
    errores: [
      { mal: 'おやすみなさい', bien: 'こんばんは', porque: 'Al entrar en un sitio de noche no digas おやすみなさい: estarías mandando a todos a la cama.' },
      { mal: 'さようなら', bien: 'またね', porque: 'さようなら suena a despedida larga. Con amigos a los que verás mañana, mejor またね.' },
      { mal: 'こんにち-ha', bien: 'こんにちは', porque: 'La última letra es は, pero aquí se lee «wa».' },
    ],
    oido: { palabras: ['おはよう', 'さようなら'], texto: 'El acento japonés no es de fuerza, sino de altura: la voz sube o baja, pero ningún golpe suena más fuerte. おはよう empieza bajo, sube y ya no baja.' },
    partes: [
      { titulo: 'おはよう', nombre: 'Saludar a tus vecinos', dibujo: 'actores/mori-saluda', logro: 'saludar por la mañana, por la tarde y de noche', escena: 0, palabras: ['おはよう', 'おはようございます', 'こんにちは', 'こんばんは', 'またね', 'おやすみなさい'], con: ['video', 'cultura'],
        practica: [
          { t: 'oir', ja: 'おはよう。', opciones: ['Buenos días', 'Hola, buenas tardes', 'Buenas noches'], porque: 'おはよう es solo para la mañana.', mide: ['おはよう'] },
          { t: 'elegir', pide: '¿Qué le dices a la señora Mori a las ocho de la mañana?', opciones: ['おはようございます', 'おはよう', 'こんにちは'], porque: 'Es una persona mayor a la que conoces poco: añade ございます.', mide: ['おはようございます'] },
          { t: 'elegir', pide: 'Te cruzas con Yui a las nueve de la noche. ¿Qué le dices?', opciones: ['こんばんは', 'おはよう', 'こんにちは'], porque: 'Cuando ya ha oscurecido, こんばんは.', mide: ['こんばんは'] },
          { t: 'elegir', pide: 'Son las cinco de la tarde y llega Ken. ¿Cómo te saluda?', opciones: ['こんにちは', 'おやすみなさい', 'またね'], porque: 'こんにちは sirve desde el mediodía hasta que oscurece.', mide: ['こんにちは'] },
          { t: 'elegir', pide: 'Yui se va a dormir. ¿Qué le dices?', opciones: ['おやすみなさい', 'こんばんは', 'おはよう'], porque: 'おやすみなさい despide a quien se va a la cama.', mide: ['おやすみなさい'] },
        ] },
      { titulo: 'あいうえお', nombre: 'Las cinco vocales', dibujo: 'dibujos/letra-a', logro: 'leer las cinco vocales', kana: ['あ', 'い', 'う', 'え', 'お'], palabras: ['いえ', 'うえ', 'あおい', 'いい'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']], porque: 'Son las cinco vocales, y suenan casi como en español.', mide: ['あ', 'い', 'う', 'え', 'お'] },
          { t: 'elegir', pide: '¿Cómo se lee?', ja: 'え', opciones: ['e', 'a', 'o'], porque: 'え es «e», la que corre con el pañuelo al viento.', mide: ['え'] },
        ] },
      { titulo: 'またね', nombre: 'Llegar y despedirte', dibujo: 'dibujos/luna', palabras: ['さようなら'], con: ['ejemplos', 'compara', 'errores', 'oido', 'hablar'],
        practica: [
          { t: 'elegir', pide: 'Son las diez de la noche y entras en un restaurante. ¿Qué dices?', opciones: ['こんばんは', 'おやすみなさい', 'おはよう'], porque: 'Al llegar de noche se dice こんばんは. おやすみなさい es para irse a dormir.', mide: ['こんばんは', 'おやすみなさい'] },
          { t: 'elegir', pide: 'Te despides de Yui, que es tu amiga y a quien verás mañana.', opciones: ['またね', 'さようなら', 'こんにちは'], porque: 'またね es «hasta luego» entre amigos.', mide: ['またね', 'さようなら'] },
          { t: 'ordenar', es: 'Buenos días, señora Mori.', ja: 'もり-さん、 おはようございます。', tambien: 'おはようございます。 もり-さん', porque: 'Lo normal es el nombre con さん y después el saludo.', mide: ['おはようございます'] },
          { t: 'escribir', es: 'Buenos días (a un amigo)', ja: 'おはよう', porque: 'お, は, よ, う: la «o» larga del final se escribe con う.', mide: ['おはよう', 'お', 'う'] },
        ] },
    ],
    hablar: { pide: 'Di los tres saludos del día, uno detrás de otro, y dale a cada kana el mismo tiempo.', modelo: [{ ja: 'おはようございます。', es: 'Buenos días.' }, { ja: 'こんにちは。', es: 'Hola.' }, { ja: 'こんばんは。', es: 'Buenas noches.' }] },
    cultura: { titulo: 'La inclinación', texto: 'Al saludar no hay besos ni apretón de manos: se inclina un poco la cabeza. Con un vecino basta un gesto corto. Si dudas, haz lo mismo que la otra persona.' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 2, titulo: 'ありがとう', nombre: 'Dar las gracias y disculparte', logro: 'dar las gracias y disculparme',
    escenas: [{
      momento: 'tarde', cuenta: 'Sara entra deprisa en el centro cultural y choca con Ken. A él se le cae un cuaderno.',
      lineas: [
        { quien: 'sara', ja: 'ごめんなさい。', es: '¡Lo siento!' }, { quien: 'ken', ja: 'だいじょうぶ、 だいじょうぶ。', es: 'No pasa nada, no pasa nada.' },
        { quien: 'sara', ja: 'どうぞ。', es: 'Toma.' }, { quien: 'ken', ja: 'ありがとうございます。', es: 'Muchas gracias.' }, { quien: 'sara', ja: 'いいえ。', es: 'No hay de qué.' },
      ],
    }],
    video: { titulo: 'Una palabra que abre puertas', planos: [
      { voz: 'Hoy aprendemos a dar las gracias y a pedir perdón. Es lo que más vas a usar.' },
      { voz: 'Gracias es arigatou. Con respeto, arigatou gozaimasu. Ya conoces esa segunda parte.', ja: 'ありがとうございます。', es: 'Muchas gracias.', quien: 'ken' },
      { voz: 'Si te dan las gracias, lo normal es quitarle importancia con un iie.', ja: 'いいえ。', es: 'No hay de qué.', quien: 'sara' },
      { voz: 'Para ofrecer algo o ceder el paso, douzo.', ja: 'どうぞ。', es: 'Adelante.', quien: 'mori' },
      { voz: 'Sumimasen vale para dos cosas: disculparte por algo pequeño y llamar la atención de alguien.', ja: 'すみません。', es: 'Perdone.', quien: 'sara' },
      { voz: 'Si has hecho algo que de verdad molesta, gomen nasai.', ja: 'ごめんなさい。', es: 'Lo siento.', quien: 'sara' },
      { voz: 'Y si no ha sido nada, daijoubu.', ja: 'だいじょうぶ。', es: 'No pasa nada.', quien: 'ken' },
      { voz: 'Con estas seis palabras ya puedes salir a la calle con educación.' },
    ] },
    ejemplos: [
      { ja: 'どうも ありがとうございます。', es: 'Muchísimas gracias.' }, { ja: 'すみません、 だいじょうぶ？', es: 'Perdón, ¿estás bien?' }, { ja: 'はい、 どうぞ。', es: 'Sí, adelante.' },
      { ja: 'いいえ、 だいじょうぶ。', es: 'No, no hace falta.' }, { ja: 'どういたしまして。', es: 'De nada.' },
    ],
    compara: { es: 'Perdone, ¿la hora? / Perdón por el golpe', ja: 'すみません。', texto: 'En los dos casos vale すみません, igual que nuestro «perdón». Además, en japonés se usa para agradecer una molestia: si alguien te guarda el sitio, すみません también es dar las gracias.' },
    errores: [
      { mal: 'ありがと', bien: 'ありがとう', porque: 'La «o» del final es larga. Cuenta cinco golpes: a, ri, ga, to, u.' },
      { mal: 'どうぞ', bien: 'どうも', porque: 'Se parecen mucho. どうぞ ofrece («toma»); どうも agradece («gracias»).' },
      { mal: 'はい', bien: 'いいえ', porque: 'Cuando te dan las gracias, いいえ no es un «no» seco: es «no hay de qué».' },
    ],
    oido: { palabras: ['ありがとう', 'すみません'], texto: 'En ありがとう la voz sube en «ri» y baja enseguida. Un hispanohablante suele cargar la «to»: evítalo y piensa en la bajada, no en la fuerza.' },
    partes: [
      { titulo: 'ごめんなさい', nombre: 'Un choque en la puerta', dibujo: 'actores/sara-saluda', logro: 'disculparme y quitar importancia', escena: 0, palabras: ['ごめんなさい', 'だいじょうぶ', 'どうぞ', 'ありがとうございます', 'いいえ'],
        practica: [
          { t: 'elegir', pide: 'Ken te pisa sin querer y se disculpa. Le quitas importancia.', opciones: ['だいじょうぶ', 'ありがとうございます', 'どうぞ'], porque: 'だいじょうぶ es «no pasa nada».', mide: ['だいじょうぶ'] },
          { t: 'elegir', pide: 'A Ken se le cae el bolígrafo y se lo devuelves. ¿Qué dices?', opciones: ['どうぞ', 'ごめんなさい', 'いいえ'], porque: 'どうぞ acompaña a lo que das: «toma».', mide: ['どうぞ'] },
          { t: 'elegir', pide: 'Llegas tarde y Ken lleva un rato esperando.', opciones: ['ごめんなさい', 'どうぞ', 'いいえ'], porque: 'Has causado una molestia de verdad: ごめんなさい.', mide: ['ごめんなさい'] },
        ] },
      { titulo: 'かきくけこ', nombre: 'La fila de la «k»', dibujo: 'dibujos/letra-ka', logro: 'leer la fila de la «k»', kana: ['か', 'き', 'く', 'け', 'こ'], palabras: ['えき', 'あかい', 'ここ', 'いく'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko']], porque: 'La fila de la «k»: las cinco vocales con una «k» delante.', mide: ['か', 'き', 'く', 'け', 'こ'] },
          { t: 'elegir', pide: '¿Cómo se lee?', ja: 'き', opciones: ['ki', 'ke', 'ku'], porque: 'き es la llave: «key».', mide: ['き'] },
        ] },
      { titulo: 'すみません', nombre: 'Una palabra que abre puertas', dibujo: 'dibujos/campana', logro: 'dar las gracias y llamar a alguien', palabras: ['ありがとう', 'すみません', 'どうも', 'はい', 'どういたしまして'], con: ['video', 'ejemplos', 'compara'],
        practica: [
          { t: 'oir', ja: 'すみません。', opciones: ['Perdone', 'Adelante', 'No pasa nada'], porque: 'すみません sirve para disculparse y para llamar a alguien.', mide: ['すみません'] },
          { t: 'elegir', pide: 'Le ofreces tu asiento a la señora Mori.', opciones: ['どうぞ', 'どうも', 'ごめんなさい'], porque: 'どうぞ acompaña a lo que das u ofreces.', mide: ['どうぞ', 'どうも'] },
          { t: 'elegir', pide: 'Quieres llamar a un camarero.', opciones: ['すみません', 'ごめんなさい', 'おはよう'], porque: 'ごめんなさい es solo para pedir perdón. Para llamar a alguien, すみません.', mide: ['すみません', 'ごめんなさい'] },
        ] },
      { titulo: 'どうも ありがとう', nombre: 'Responder a un gracias', dibujo: 'dibujos/regalo', con: ['errores', 'oido', 'hablar', 'cultura'],
        practica: [
          { t: 'elegir', pide: 'Yui te dice «ありがとう». ¿Qué contestas?', opciones: ['いいえ', 'はい', 'すみません'], porque: 'Lo más natural es いいえ. どういたしまして también es correcto, pero suena más formal.', mide: ['いいえ', 'はい', 'どういたしまして'] },
          { t: 'escribir', es: 'Gracias', ja: 'ありがとう', porque: 'Acaba en う porque la «o» es larga.', mide: ['ありがとう', 'あ', 'う'] },
          { t: 'elegir', pide: 'Quieres decir «muchísimas gracias».', opciones: ['どうも ありがとうございます。', 'どうぞ ありがとう。', 'いいえ、 どうも。'], porque: 'どうも delante da más fuerza a las gracias. どうぞ es para ofrecer.', mide: ['どうも', 'ありがとうございます'] },
        ] },
    ],
    hablar: { pide: 'Imagina que alguien te sujeta la puerta. Dale las gracias con respeto.', modelo: [{ ja: 'どうも ありがとうございます。', es: 'Muchísimas gracias.' }] },
    cultura: { titulo: 'Rechazar con suavidad', texto: 'だいじょうぶ también se usa para decir que no: si en la tienda te ofrecen una bolsa y no la quieres, un «だいじょうぶ» con la mano en alto es «no, gracias».' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 3, titulo: 'はじめまして', nombre: 'Decir tu nombre', logro: 'decir mi nombre',
    escenas: [{
      momento: 'tarde', cuenta: 'Sara llega por primera vez a un intercambio de idiomas. Ken se acerca a recibirla.',
      lineas: [
        { quien: 'ken', ja: 'はじめまして。 ケン-です。', es: 'Encantado. Soy Ken.' }, { quien: 'sara', ja: 'はじめまして。 わたし-は サラ-です。', es: 'Encantada. Yo soy Sara.' },
        { quien: 'sara', ja: 'どうぞ よろしく。', es: 'Un placer.' }, { quien: 'ken', ja: 'よろしく。', es: 'Igualmente.' },
      ],
    }],
    video: { titulo: 'A は B です', planos: [
      { voz: 'Con una sola estructura ya puedes presentarte. Mira esta frase.', ja: 'わたし-は サラ-です。', es: 'Yo soy Sara.', quien: 'sara' },
      { voz: 'Watashi significa yo.', ja: 'わたし-は サラ-です。', es: 'Yo soy Sara.', marca: 'わたし' },
      { voz: 'Después viene wa. Avisa de qué estamos hablando: en cuanto a mí…', ja: 'わたし-は サラ-です。', es: 'En cuanto a mí…', marca: 'は' },
      { voz: 'Ojo: se escribe con la letra ha, pero cuando marca el tema suena wa.', ja: 'わたし-は サラ-です。', es: 'Se escribe «ha», suena «wa».', marca: 'は' },
      { voz: 'Y al final, desu. Cierra la frase con educación. Hace un papel parecido a soy, eres o es.', ja: 'わたし-は サラ-です。', es: 'Yo soy Sara.', marca: 'です' },
      { voz: 'Desu no cambia con la persona. Luis es profesor.', ja: 'ルイス-さん-は せんせい-です。', es: 'Luis es profesor.', marca: 'です', quien: 'luis' },
      { voz: 'Si ya se sabe que hablas de ti, watashi wa sobra. Es lo más natural.', ja: 'サラ-です。', es: 'Soy Sara.', quien: 'sara' },
      { voz: 'Resumen: tema, wa, lo que es y desu.', ja: 'わたし-は がくせい-です。', es: 'Soy estudiante.' },
    ] },
    ejemplos: [
      { ja: 'わたし-は サラ-です。', es: 'Yo soy Sara.' }, { ja: 'わたし-は がくせい-です。', es: 'Yo soy estudiante.' }, { ja: 'ルイス-さん-は せんせい-です。', es: 'Luis es profesor.' },
      { ja: 'もり-さん-は せんせい-です。', es: 'La señora Mori es profesora.' }, { ja: 'お-なまえ-は？', es: '¿Cómo te llamas?' },
    ],
    compara: { es: 'Soy estudiante.', ja: 'わたし-は がくせい-です。', texto: 'En español tampoco ponemos artículo: «soy estudiante». La diferencia es que en japonés です va siempre al final y no cambia: vale para yo, tú, ella o nosotros.' },
    errores: [
      { mal: 'わたし-ha', bien: 'わたし-は', porque: 'Como partícula, は se dice «wa».' },
      { mal: 'わたし-は サラ-さん-です。', bien: 'わたし-は サラ-です。', porque: 'さん muestra respeto a los demás. Nunca te lo pongas a ti.' },
      { mal: 'わたし-は… わたし-は…', bien: 'サラ-です。 がくせい-です。', porque: 'Repetir わたしは en cada frase cansa. Con decirlo una vez, o ninguna, basta.' },
    ],
    oido: { palabras: ['わたし', 'せんせい', 'なまえ'], texto: 'わたし es plano: empieza bajo, sube y se queda arriba. Si dices «wataSHÍ» con fuerza al final, se nota el acento español.' },
    partes: [
      { titulo: 'はじめまして', nombre: 'Conocer a alguien', dibujo: 'actores/ken-saluda', logro: 'saludar a alguien que acabo de conocer', escena: 0, palabras: ['はじめまして', 'わたし', 'よろしく'], con: ['cultura'],
        practica: [
          { t: 'elegir', pide: 'Acabas de conocer a alguien. ¿Qué dices lo primero?', opciones: ['はじめまして', 'またね', 'おやすみなさい'], porque: 'はじめまして se dice solo la primera vez.', mide: ['はじめまして', 'よろしく'] },
          { t: 'elegir', pide: 'Eres Sara y te presentas. ¿Cuál es correcta?', opciones: ['サラ-です。', 'サラ-さん-です。', 'です-サラ。'], porque: 'Sin さん para una misma, y con です al final.' },
          { t: 'elegir', pide: 'Ken te dice «よろしく». ¿Qué le contestas?', opciones: ['よろしく', 'さようなら', 'ごめんなさい'], porque: 'Se devuelve igual: aquí hace de «igualmente».', mide: ['よろしく'] },
        ] },
      { titulo: 'さしすせそ', nombre: 'La fila de la «s»', dibujo: 'dibujos/letra-sa', logro: 'leer la fila de la «s»', kana: ['さ', 'し', 'す', 'せ', 'そ'], palabras: ['あさ', 'いす', 'かさ', 'すし'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so']], porque: 'Ojo con し: se dice «shi», no «si».', mide: ['さ', 'し', 'す', 'せ', 'そ'] },
        ] },
      { titulo: 'A は B です', nombre: 'Tu primera frase', dibujo: 'dibujos/estudio', logro: 'decir quién es quién', palabras: ['がくせい', 'せんせい', 'なまえ'], con: ['video', 'ejemplos', 'compara'],
        practica: [
          { t: 'oir', ja: 'わたし-は がくせい-です。', opciones: ['Soy estudiante', 'Soy profesora', 'Es Sara'], porque: 'がくせい es estudiante.', mide: ['わたし', 'がくせい'] },
          { t: 'completar', ja: 'わたし-＿ サラ-です。', es: 'Yo soy Sara.', opciones: ['は', 'です', 'さん'], porque: 'は marca de quién hablamos.', mide: ['わたし'] },
          { t: 'ordenar', es: 'Luis es profesor.', ja: 'ルイス-さん-は せんせい-です。', porque: 'Primero el tema con は y al final です.', mide: ['せんせい'] },
          { t: 'elegir', pide: 'Quieres saber cómo se llama alguien.', opciones: ['お-なまえ-は？', 'サラ-です。', 'はじめまして。'], porque: 'なまえ es «nombre». La お delante muestra respeto.', mide: ['なまえ'] },
        ] },
      { titulo: 'サラ-です', nombre: 'Presentarte con naturalidad', dibujo: 'actores/sara-habla', con: ['errores', 'oido', 'hablar'],
        practica: [
          { t: 'elegir', pide: 'En «わたしは», ¿cómo suena は?', opciones: ['wa', 'ha', 'ba'], porque: 'Como partícula suena «wa».', mide: ['わたし'] },
          { t: 'elegir', pide: 'Ya se sabe que hablas de ti. ¿Qué suena más natural?', opciones: ['がくせい-です。', 'わたし-は わたし-です。', 'がくせい-さん-です。'], porque: 'わたしは se puede quitar, y さん nunca va contigo.', mide: ['がくせい'] },
          { t: 'ordenar', es: 'Yo soy estudiante.', ja: 'わたし-は がくせい-です。', porque: 'Tema, は, lo que eres y です.', mide: ['わたし', 'がくせい'] },
        ] },
    ],
    hablar: { pide: 'Preséntate con tu nombre. Cambia «Sara» por el tuyo.', modelo: [{ ja: 'はじめまして。 サラ-です。 どうぞ よろしく。', es: 'Encantada. Soy Sara. Un placer.' }] },
    cultura: { titulo: 'よろしく no se traduce', texto: 'Viene a decir «trátame bien» o «cuento contigo». Se dice al conocer a alguien y al pedir un favor. Acompáñalo de una pequeña inclinación.' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 4, titulo: 'スペイン-じん-です', nombre: 'Decir de dónde eres', logro: 'decir de dónde soy y preguntarlo',
    escenas: [{
      momento: 'tarde', cuenta: 'En el intercambio, Ken y Sara comparan sus países delante de un mapa.',
      lineas: [
        { quien: 'ken', ja: 'サラ-さん、 お-くに-は どこ-です-か。', es: 'Sara, ¿de qué país eres?' }, { quien: 'sara', ja: 'スペイン-です。', es: 'De España.' },
        { quien: 'sara', ja: 'ケン-さん-は にほんじん-です-か。', es: '¿Tú eres japonés, Ken?' }, { quien: 'ken', ja: 'はい、 にほんじん-です。', es: 'Sí, soy japonés.' },
      ],
    }],
    video: { titulo: 'País y persona', planos: [
      { voz: 'Hoy decimos de dónde somos. Empezamos por Japón: nihon.', ja: 'にほん', es: 'Japón', quien: 'ken' },
      { voz: 'Si al país le pegamos jin, tenemos a la persona. Nihonjin, japonés o japonesa.', ja: 'にほんじん-です。', es: 'Soy japonés.', marca: 'にほんじん', quien: 'ken' },
      { voz: 'Funciona con casi todos. Supein, supeinjin.', ja: 'スペイン-じん-です。', es: 'Soy española.', marca: 'じん', quien: 'sara' },
      { voz: 'Mekishiko, mekishikojin. Sirve igual para hombre y para mujer.', ja: 'メキシコ-じん-です。', es: 'Soy mexicano.', marca: 'じん', quien: 'luis' },
      { voz: 'Para preguntar no movemos nada. Añadimos ka al final.', ja: 'にほんじん-です-か。', es: '¿Eres japonés?', marca: 'か' },
      { voz: 'Y para preguntar el lugar, doko: dónde.', ja: 'お-くに-は どこ-です-か。', es: '¿De qué país eres?', marca: 'どこ' },
      { voz: 'La o de delante de kuni es un detalle de respeto. Al hablar del tuyo, quítala.', ja: 'お-くに-は どこ-です-か。', es: '¿De qué país eres?', marca: 'お' },
      { voz: 'País más jin para la persona, y ka para preguntar.' },
    ] },
    ejemplos: [
      { ja: 'わたし-は スペイン-じん-です。', es: 'Yo soy española.' }, { ja: 'ルイス-さん-は メキシコ-じん-です。', es: 'Luis es mexicano.' }, { ja: 'くに-は ペルー-です。', es: 'Mi país es Perú.' },
      { ja: 'サラ-さん-は コロンビア-じん-です-か。', es: '¿Sara es colombiana?' }, { ja: 'いいえ、 スペイン-じん-です。', es: 'No, es española.' },
    ],
    compara: { es: '¿Eres japonés?', ja: 'にほんじん-です-か。', texto: 'En español cambiamos la entonación y ponemos «¿?». En japonés se añade か y la frase acaba en un punto normal. No hay masculino ni femenino: にほんじん vale para todos.' },
    errores: [
      { mal: 'にほん-です。', bien: 'にほんじん-です。', porque: 'Sin じん estarías diciendo que eres un país.' },
      { mal: 'です-か にほんじん？', bien: 'にほんじん-です-か。', porque: 'El orden no cambia al preguntar: か siempre va al final.' },
      { mal: 'わたし-の お-くに', bien: 'くに-は スペイン-です。', porque: 'La お de respeto es para lo de los demás.' },
    ],
    oido: { palabras: ['にほん', 'にほんじん', 'どこ'], texto: 'En にほん la voz baja después de «ho». Al añadir じん la bajada se mueve: ahora llega después de «ji». La ん cuenta como un golpe entero.' },
    partes: [
      { titulo: 'お-くに-は？', nombre: '¿De qué país eres?', dibujo: 'dibujos/globo', logro: 'preguntar de dónde es alguien', escena: 0, palabras: ['くに', 'どこ', 'にほん', 'にほんじん', 'スペイン'],
        practica: [
          { t: 'oir', ja: 'にほんじん-です-か。', opciones: ['¿Es japonés?', 'Es japonés', '¿Dónde está Japón?'], porque: 'El か del final hace la pregunta.', mide: ['にほんじん'] },
          { t: 'completar', ja: 'お-くに-は ＿-です-か。', es: '¿De qué país eres?', opciones: ['どこ', 'にほん', 'スペイン'], porque: 'どこ pregunta por el lugar.', mide: ['どこ', 'くに'] },
          { t: 'completar', ja: 'ケン-さん-は にほんじん-です-＿。', es: '¿Eres japonés, Ken?', opciones: ['か', 'は', 'さん'], porque: 'か al final convierte la frase en pregunta.', mide: ['にほんじん'] },
          { t: 'elegir', pide: 'Ken te pregunta de qué país eres. ¿Qué le contestas?', opciones: ['スペイン-です。', 'どこ-です-か。', 'ケン-です。'], porque: 'Basta con el país y です.', mide: ['スペイン'] },
        ] },
      { titulo: 'たちつてと', nombre: 'La fila de la «t»', dibujo: 'dibujos/letra-ta', logro: 'leer la fila de la «t»', kana: ['た', 'ち', 'つ', 'て', 'と'], palabras: ['くつ', 'つくえ', 'とけい', 'した', 'あした', 'ちかてつ'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to']], porque: 'Ojo con ち «chi» y つ «tsu»: no siguen la regla de la fila.', mide: ['た', 'ち', 'つ', 'て', 'と'] },
        ] },
      { titulo: 'スペイン-じん-です', nombre: 'País y persona', dibujo: 'dibujos/maleta', logro: 'decir mi nacionalidad', palabras: ['メキシコ', 'アルゼンチン', 'コロンビア', 'ペルー'], con: ['video', 'ejemplos', 'compara'],
        practica: [
          { t: 'parejas', pide: 'Une cada país', pares: [['スペイン', 'España'], ['メキシコ', 'México'], ['アルゼンチン', 'Argentina'], ['ペルー', 'Perú']], porque: 'Los nombres de fuera se escriben en katakana, que verás en la sección 2.', mide: ['スペイン', 'メキシコ', 'アルゼンチン', 'ペルー'] },
          { t: 'ordenar', es: '¿Ken es japonés?', ja: 'ケン-さん-は にほんじん-です-か。', porque: 'Igual que la frase normal, y か al final.', mide: ['にほんじん'] },
          { t: 'completar', ja: 'わたし-は コロンビア-＿-です。', es: 'Yo soy colombiano.', opciones: ['じん', 'か', 'さん'], porque: 'País + じん: la persona de ese país.', mide: ['コロンビア'] },
        ] },
      { titulo: '日本人', nombre: 'Tus primeros kanji', dibujo: 'dibujos/letra-sol', palabras: ['ひと'], con: ['errores', 'oido', 'hablar', 'cultura'],
        practica: [
          { t: 'elegir', pide: 'Estos dos dibujos juntos son «Japón». ¿Cómo se leen?', ja: '日本', opciones: ['にほん', 'ひと', 'くに'], porque: '日本 es にほん. Con 人 detrás, 日本人, es にほんじん.', mide: ['にほん', 'ひと'] },
          { t: 'elegir', pide: '¿Qué significa «スペインじん»?', opciones: ['Persona de España', 'España', 'Idioma español'], porque: 'じん es la persona de ese país.', mide: ['スペイン'] },
          { t: 'ordenar', es: 'Mi país es Perú.', ja: 'くに-は ペルー-です。', porque: 'Es tu país, así que くに va sin お.', mide: ['くに', 'ペルー'] },
        ] },
    ],
    hablar: { pide: 'Di de qué país eres.', modelo: [{ ja: 'わたし-は スペイン-じん-です。', es: 'Yo soy española.' }] },
    cultura: { titulo: 'El origen del sol', texto: '日 es el sol y 本, el origen. 日本 es «el origen del sol», porque visto desde China el sol sale por Japón. Y 人 es una persona andando: fíjate en las dos piernas.' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 5, titulo: 'お-しごと-は？', nombre: 'Hablar de a qué te dedicas', logro: 'decir a qué me dedico y preguntarlo',
    escenas: [{
      momento: 'ocaso', cuenta: 'Hora del descanso. Sara y Ken toman un té y hablan de lo que hacen cada día.',
      lineas: [
        { quien: 'sara', ja: 'ケン-さん、 お-しごと-は なん-です-か。', es: 'Ken, ¿a qué te dedicas?' }, { quien: 'ken', ja: 'かいしゃいん-です。', es: 'Trabajo en una empresa.' },
        { quien: 'ken', ja: 'サラ-さん-は がくせい-です-か。', es: '¿Tú eres estudiante, Sara?' }, { quien: 'sara', ja: 'はい、 そう-です。 だいがくせい-です。', es: 'Sí, así es. Voy a la universidad.' },
      ],
    }],
    video: { titulo: 'Preguntar y responder', planos: [
      { voz: 'Ya sabes preguntar con ka. Hoy lo usamos para hablar del trabajo.' },
      { voz: 'Shigoto es trabajo. Nan significa qué.', ja: 'お-しごと-は なん-です-か。', es: '¿A qué te dedicas?', marca: 'なん', quien: 'sara' },
      { voz: 'Fíjate: la palabra que pregunta va justo en el hueco de la respuesta.', ja: 'お-しごと-は なん-です-か。', es: '¿A qué te dedicas?', marca: 'なん' },
      { voz: 'Quitamos nan, ponemos la respuesta, y listo.', ja: 'しごと-は かいしゃいん-です。', es: 'Trabajo en una empresa.', marca: 'かいしゃいん', quien: 'ken' },
      { voz: 'Lo normal es decir solo lo nuevo.', ja: 'かいしゃいん-です。', es: 'Trabajo en una empresa.', quien: 'ken' },
      { voz: 'Si la pregunta es de sí o no, contestamos con hai, sou desu: sí, así es.', ja: 'はい、 そう-です。', es: 'Sí, así es.', marca: 'そう', quien: 'sara' },
      { voz: 'El orden no cambia nunca. Solo cambia la pieza del medio.' },
    ] },
    ejemplos: [
      { ja: 'お-しごと-は なん-です-か。', es: '¿A qué te dedicas?' }, { ja: 'わたし-は てんいん-です。', es: 'Trabajo en una tienda.' }, { ja: 'もり-さん-は いしゃ-です-か。', es: '¿La señora Mori es médica?' },
      { ja: 'いいえ、 せんせい-です。', es: 'No, es profesora.' }, { ja: 'ユイ-さん-は だいがくせい-です。', es: 'Yui es universitaria.' },
    ],
    compara: { es: '¿A qué te dedicas?', ja: 'お-しごと-は なん-です-か。', texto: 'En español la palabra que pregunta va la primera. En japonés se queda en su sitio, donde irá la respuesta: なんですか → かいしゃいんです.' },
    errores: [
      { mal: 'なに-です-か。', bien: 'なん-です-か。', porque: 'La palabra es なに, pero delante de です se acorta a なん.' },
      { mal: 'わたし-の お-しごと', bien: 'しごと-は てんいん-です。', porque: 'お es para el trabajo de los demás. Para el tuyo, しごと a secas.' },
      { mal: 'はい、 です。', bien: 'はい、 そう-です。', porque: 'です no puede ir solo. Necesita algo delante, aunque sea そう.' },
    ],
    oido: { palabras: ['しごと', 'なん', 'かいしゃいん'], texto: 'なん baja justo después de «na»; しごと es plano. En しゃ hay dos letras, pero un solo golpe: ka-i-sha-i-n son cinco.' },
    partes: [
      { titulo: 'お-しごと-は？', nombre: 'Hablar en el descanso', dibujo: 'dibujos/te', logro: 'preguntar a qué se dedica alguien', escena: 0, palabras: ['しごと', 'なん', 'かいしゃいん', 'だいがくせい', 'そう'],
        practica: [
          { t: 'oir', ja: 'お-しごと-は なん-です-か。', opciones: ['¿A qué te dedicas?', '¿De qué país eres?', '¿Eres estudiante?'], porque: 'しごと es trabajo.', mide: ['しごと', 'なん'] },
          { t: 'completar', ja: 'お-しごと-は ＿-です-か。', es: '¿A qué te dedicas?', opciones: ['なん', 'どこ', 'そう'], porque: 'なん pregunta «qué»; どこ, «dónde».', mide: ['なん'] },
          { t: 'elegir', pide: 'Te preguntan «がくせいですか» y sí lo eres.', opciones: ['はい、 そう-です。', 'はい、 です。', 'いいえ、 そう-です。'], porque: 'そうです repite la idea sin repetir la palabra.', mide: ['そう'] },
        ] },
      { titulo: 'なにぬねの', nombre: 'La fila de la «n»', dibujo: 'dibujos/letra-na', logro: 'leer la fila de la «n»', kana: ['な', 'に', 'ぬ', 'ね', 'の'], palabras: ['さかな', 'おかね', 'にく', 'なつ'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no']], porque: 'Las cinco vocales con una «n» delante. ぬ y ね acaban en un rizo.', mide: ['な', 'に', 'ぬ', 'ね', 'の'] },
          { t: 'escribir', es: 'País', ja: 'くに', porque: 'く ya lo conocías, y に es de hoy.', mide: ['くに', 'く', 'に'] },
        ] },
      { titulo: 'なん-です-か', nombre: 'Preguntar y responder', dibujo: 'dibujos/maletin', logro: 'responder a una pregunta sobre el trabajo', palabras: ['いしゃ', 'てんいん'], con: ['video', 'ejemplos', 'compara'],
        practica: [
          { t: 'ordenar', es: '¿La señora Mori es médica?', ja: 'もり-さん-は いしゃ-です-か。', porque: 'Tema, は, lo que es, です y か.', mide: ['いしゃ'] },
          { t: 'escribir', es: 'Dependiente', ja: 'てんいん', porque: 'て, ん, い, ん: la ん suena dos veces, y cada una es un golpe.', mide: ['てんいん', 'て'] },
          { t: 'completar', ja: 'わたし-は てんいん-＿。', es: 'Trabajo en una tienda.', opciones: ['です', 'か', 'は'], porque: 'です cierra la frase.', mide: ['てんいん'] },
        ] },
      { titulo: 'こうこうせい-です', nombre: 'Decir a qué te dedicas', dibujo: 'actores/luis-habla', palabras: ['こうこうせい', 'エンジニア'], con: ['errores', 'oido', 'hablar', 'cultura'],
        practica: [
          { t: 'parejas', pide: 'Une cada ocupación', pares: [['いしゃ', 'médica'], ['てんいん', 'dependienta'], ['かいしゃいん', 'empleada de empresa'], ['こうこうせい', 'estudiante de instituto']], porque: 'Los que acaban en せい estudian.', mide: ['いしゃ', 'てんいん', 'かいしゃいん', 'こうこうせい'] },
          { t: 'elegir', pide: 'Ken trabaja en una empresa. ¿De qué?', ja: 'ケン-さん-は エンジニア-です。', opciones: ['Es ingeniero', 'Es profesor', 'Es universitario'], porque: 'エンジニア viene del inglés «engineer».', mide: ['エンジニア', 'だいがくせい'] },
          { t: 'elegir', pide: 'Le preguntas a la señora Mori por su trabajo.', opciones: ['お-しごと-は なん-です-か。', 'お-くに-は どこ-です-か。', 'しごと-です。'], porque: 'お delante de しごと, porque es el trabajo de otra persona.', mide: ['しごと', 'なん'] },
        ] },
    ],
    hablar: { pide: 'Di a qué te dedicas. Si estudias, usa がくせい, だいがくせい o こうこうせい.', modelo: [{ ja: 'わたし-は だいがくせい-です。', es: 'Soy universitaria.' }] },
    cultura: { titulo: 'La empresa antes que el puesto', texto: 'Mucha gente responde かいしゃいん, «trabajo en una empresa», sin dar más detalle. No es que oculte algo: en una primera charla es suficiente.' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 6, titulo: 'いぬ-じゃないです', nombre: 'Decir que no y decir «también»', logro: 'decir que no y que yo también',
    escenas: [{
      momento: 'ocaso', cuenta: 'Sara dibuja a Mimi, la gata del centro. La señora Mori no acaba de verlo claro.',
      lineas: [
        { quien: 'mori', ja: 'いぬ-です-か。', es: '¿Es un perro?' }, { quien: 'sara', ja: 'いいえ、 いぬ-じゃないです。 ねこ-です。 ミミ-です。', es: 'No, no es un perro. Es un gato. Es Mimi.' },
        { quien: 'mori', ja: 'ほんとう-です-か。', es: '¿De verdad?' }, { quien: 'yui', ja: 'わたし-も がくせい-です。', es: 'Yo también soy estudiante.' }, { quien: 'mori', ja: 'みんな がくせい-です-か。', es: '¿Sois todos estudiantes?' },
      ],
    }],
    video: { titulo: 'No es, y también es', planos: [
      { voz: 'Hoy, dos piezas. Una para decir que no y otra para decir también.' },
      { voz: 'Inu desu: es un perro.', ja: 'いぬ-です。', es: 'Es un perro.', marca: 'です' },
      { voz: 'Para negarlo cambiamos desu por ja nai desu.', ja: 'いぬ-じゃないです。', es: 'No es un perro.', marca: 'じゃないです', quien: 'sara' },
      { voz: 'Y después decimos lo que sí es.', ja: 'ねこ-です。', es: 'Es un gato.', quien: 'sara' },
      { voz: 'Ahora, también. Sara es estudiante.', ja: 'サラ-さん-は がくせい-です。', es: 'Sara es estudiante.', marca: 'は', quien: 'sara' },
      { voz: 'Yui también. Quitamos wa y ponemos mo en su sitio.', ja: 'ユイ-さん-も がくせい-です。', es: 'Yui también es estudiante.', marca: 'も', quien: 'yui' },
      { voz: 'Las dos juntas no van nunca: o wa, o mo.', ja: 'わたし-も がくせい-です。', es: 'Yo también soy estudiante.', marca: 'も' },
      { voz: 'Ja nai desu para decir que no. Mo para decir también.' },
    ] },
    ejemplos: [
      { ja: 'わたし-は せんせい-じゃないです。', es: 'Yo no soy profesora.' }, { ja: 'いぬ-じゃないです。 ねこ-です。', es: 'No es un perro. Es un gato.' }, { ja: 'わたし-も スペイン-じん-です。', es: 'Yo también soy español.' },
      { ja: 'いいえ、 ちがいます。', es: 'No, se equivoca.' }, { ja: 'みんな がくせい-です。', es: 'Todos son estudiantes.' },
    ],
    compara: { es: 'No soy profesora.', ja: 'せんせい-じゃないです。', texto: 'En español el «no» va delante del verbo. En japonés la negación está al final: hay que escuchar la frase entera para saber si es un sí o un no.' },
    errores: [
      { mal: 'いいえ がくせい-です。', bien: 'がくせい-じゃないです。', porque: 'いいえ contesta a la pregunta, pero no niega la frase. Hay que cambiar です.' },
      { mal: 'わたし-は-も がくせい-です。', bien: 'わたし-も がくせい-です。', porque: 'も ocupa el sitio de は. No se ponen juntas.' },
      { mal: 'ぬこ', bien: 'ねこ', porque: 'ぬ y ね acaban las dos en un rizo. ね tiene el poste a la izquierda.' },
    ],
    oido: { palabras: ['いぬ', 'ねこ'], texto: 'Van al revés. ねこ empieza arriba y baja; いぬ empieza abajo, sube y baja justo después. Por eso いぬは acaba con la は abajo.' },
    partes: [
      { titulo: 'いぬ？ ねこ？', nombre: 'El dibujo de Sara', dibujo: 'dibujos/gato', logro: 'preguntar si algo es verdad', escena: 0, palabras: ['いぬ', 'ねこ', 'ほんとう', 'みんな'], con: ['oido', 'cultura'],
        practica: [
          { t: 'oir', ja: 'ねこ-じゃないです。', opciones: ['No es un gato', 'Es un gato', '¿Es un gato?'], porque: 'じゃないです niega.', mide: ['ねこ'] },
          { t: 'ordenar', es: 'No es un perro.', ja: 'いぬ-じゃないです。', porque: 'La negación va al final.', mide: ['いぬ'] },
          { t: 'elegir', pide: '¿Qué dice la señora Mori?', ja: 'ほんとう-です-か。', opciones: ['¿De verdad?', '¿Quién es?', '¿Dónde está?'], porque: 'ほんとう es «verdad».', mide: ['ほんとう'] },
          { t: 'elegir', pide: 'La señora Mori mira a Mimi. ¿Qué dice?', ja: 'ねこ-です。', opciones: ['Es un gato', 'Es un perro', 'No es un gato'], porque: 'ねこ es «gato».', mide: ['ねこ'] },
        ] },
      { titulo: 'はひふへほ', nombre: 'La fila de la «h»', dibujo: 'dibujos/letra-ha', logro: 'leer la fila de la «h»', kana: ['は', 'ひ', 'ふ', 'へ', 'ほ'], palabras: ['はな', 'ふね', 'ほし', 'さいふ', 'ひこうき'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho']], porque: 'La «h» se oye, como una jota muy suave. ふ se dice soplando, sin morderse el labio.', mide: ['は', 'ひ', 'ふ', 'へ', 'ほ'] },
          { t: 'escribir', es: 'Gato', ja: 'ねこ', porque: 'ね con el rizo y こ con sus dos cojines.', mide: ['ねこ', 'ね', 'こ'] },
        ] },
      { titulo: 'いぬ-じゃないです', nombre: 'No es, y también es', dibujo: 'actores/mori-habla', palabras: ['ちがいます'], con: ['video', 'ejemplos', 'compara', 'errores', 'hablar'],
        practica: [
          { t: 'completar', ja: 'わたし-＿ がくせい-です。', es: 'Yo también soy estudiante.', opciones: ['も', 'は', 'か'], porque: 'も significa «también» y ocupa el sitio de は.' },
          { t: 'elegir', pide: 'Te toman por profesor y no lo eres.', opciones: ['せんせい-じゃないです。', 'せんせい-です。', 'せんせい-も です。'], porque: 'Cambia です por じゃないです.', mide: ['せんせい'] },
          { t: 'elegir', pide: 'Alguien te llama por otro nombre. ¿Qué dices?', opciones: ['いいえ、 ちがいます。', 'はい、 そう-です。', 'みんな-です。'], porque: 'ちがいます es «no, se equivoca». Dicho con calma es educado.', mide: ['ちがいます', 'みんな'] },
          { t: 'elegir', pide: 'Te preguntan «いぬですか» y es un gato.', opciones: ['いいえ、 ねこ-です。', 'はい、 いぬ-です。', 'ねこ-も いぬ-です。'], porque: 'Primero いいえ y después lo que sí es.', mide: ['ねこ', 'いぬ'] },
          { t: 'completar', ja: 'わたし-は せんせい-＿。', es: 'Yo no soy profesora.', opciones: ['じゃないです', 'です', 'も'], porque: 'じゃないです ocupa el sitio de です.', mide: ['せんせい'] },
          { t: 'ordenar', es: 'Yo también soy española.', ja: 'わたし-も スペイン-じん-です。', porque: 'も va donde iría は.', mide: ['わたし'] },
        ] },
    ],
    hablar: { pide: 'Di algo que no eres y luego lo que sí eres.', modelo: [{ ja: 'せんせい-じゃないです。 がくせい-です。', es: 'No soy profesora. Soy estudiante.' }] },
    cultura: { titulo: 'Los gatos también hablan otro idioma', texto: 'En Japón los gatos dicen «nyaa» y los perros «wan wan». Por eso los niños pequeños llaman ニャンニャン al gato y ワンワン al perro.' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 7, titulo: 'わたし-の ともだち', nombre: 'Presentar a otra persona', logro: 'presentar a un amigo y decir de quién es algo',
    escenas: [{
      momento: 'tarde', cuenta: 'Sara trae a Luis al intercambio y se lo presenta a Ken. Alguien se ha dejado un bolso en la silla.',
      lineas: [
        { quien: 'sara', ja: 'ケン-さん、 こちら-は ルイス-さん-です。 わたし-の ともだち-です。', es: 'Ken, este es Luis. Es amigo mío.' }, { quien: 'luis', ja: 'はじめまして。 ルイス-です。', es: 'Encantado. Soy Luis.' },
        { quien: 'ken', ja: 'だれ-の かばん-です-か。', es: '¿De quién es el bolso?' }, { quien: 'luis', ja: 'サラ-さん-の かばん-です。', es: 'Es el bolso de Sara.' },
      ],
    }],
    video: { titulo: 'の une dos palabras', planos: [
      { voz: 'La pieza de hoy es no. Une dos palabras y dice de quién o de qué es algo.' },
      { voz: 'Watashi no tomodachi: mi amigo.', ja: 'わたし-の ともだち', es: 'mi amigo', marca: 'の', quien: 'sara' },
      { voz: 'Primero va el dueño, después no, y al final la cosa.', ja: 'サラ-さん-の かばん', es: 'el bolso de Sara', marca: 'サラ' },
      { voz: 'Es justo al revés que en español, donde decimos el bolso de Sara.', ja: 'サラ-さん-の かばん', es: 'el bolso de Sara', marca: 'かばん' },
      { voz: 'Para preguntar de quién es, dare no.', ja: 'だれ-の かばん-です-か。', es: '¿De quién es el bolso?', marca: 'だれ', quien: 'ken' },
      { voz: 'Y para presentar a alguien, kochira wa. Es más amable que decir este.', ja: 'こちら-は ルイス-さん-です。', es: 'Este es Luis.', marca: 'こちら', quien: 'luis' },
      { voz: 'Dueño, no, cosa. Si dudas, léelo de atrás hacia delante.' },
    ] },
    ejemplos: [
      { ja: 'こちら-は わたし-の ともだち-です。', es: 'Te presento a mi amigo.' }, { ja: 'わたし-の ほん-です。', es: 'Es mi libro.' }, { ja: 'だれ-の でんわ-です-か。', es: '¿De quién es el teléfono?' },
      { ja: 'でんわ-の ばんごう-は？', es: '¿Y el número de teléfono?' }, { ja: 'かのじょ-は わたし-の かぞく-です。', es: 'Ella es de mi familia.' },
    ],
    compara: { es: 'el bolso de Sara', ja: 'サラ-さん-の かばん', texto: 'El orden se da la vuelta. En español, «cosa de dueño»; en japonés, «dueño の cosa». No hay «mi», «tu» ni «su»: todo se hace con の.' },
    errores: [
      { mal: 'かばん-の サラ-さん', bien: 'サラ-さん-の かばん', porque: 'Si traduces palabra por palabra sale «la Sara del bolso».' },
      { mal: 'わたし ともだち', bien: 'わたし-の ともだち', porque: 'Entre dos nombres hace falta の.' },
      { mal: 'かれ-は ケン-さん-です。', bien: 'こちら-は ケン-さん-です。', porque: 'かれ y かのじょ también significan «novio» y «novia». Al presentar a alguien, mejor こちら.' },
    ],
    oido: { palabras: ['ともだち', 'だれ', 'かぞく'], texto: 'だれ y かぞく empiezan arriba y bajan; ともだち sube y se queda. Con わたしの todo sigue plano hasta que llega una palabra con bajada.' },
    partes: [
      { titulo: 'こちら-は ルイス-さん', nombre: 'Traer a un amigo', dibujo: 'actores/luis-saluda', logro: 'presentar a un amigo', escena: 0, palabras: ['こちら', 'ともだち', 'だれ', 'かばん'],
        practica: [
          { t: 'ordenar', es: 'Es el bolso de Sara.', ja: 'サラ-さん-の かばん-です。', porque: 'Primero la dueña, luego の y la cosa.', mide: ['かばん'] },
          { t: 'completar', ja: '＿-の かばん-です-か。', es: '¿De quién es el bolso?', opciones: ['だれ', 'どこ', 'なん'], porque: 'だれ es «quién», y con の, «de quién».', mide: ['だれ'] },
          { t: 'elegir', pide: '¿Qué dice Luis?', ja: 'サラ-さん-の かばん-です。', opciones: ['Es el bolso de Sara', 'Es amiga de Sara', '¿Es de Sara?'], porque: 'サラさんの va delante de la cosa.', mide: ['かばん'] },
        ] },
      { titulo: 'まみむめも', nombre: 'La fila de la «m»', dibujo: 'dibujos/letra-ma', logro: 'leer la fila de la «m»', kana: ['ま', 'み', 'む', 'め', 'も'], palabras: ['うみ', 'あめ', 'まち', 'みみ'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo']], porque: 'La fila de la «m». め no lleva nudo; ぬ, sí.', mide: ['ま', 'み', 'む', 'め', 'も'] },
        ] },
      { titulo: 'わたし-の ほん', nombre: 'の une dos palabras', dibujo: 'dibujos/libro', logro: 'decir de quién es algo', palabras: ['ほん', 'でんわ', 'ばんごう', 'かのじょ', 'かぞく'], con: ['video', 'ejemplos', 'compara'],
        practica: [
          { t: 'oir', ja: 'わたし-の ほん-です。', opciones: ['Es mi libro', 'Es mi amigo', '¿Es tu libro?'], porque: 'わたしの es «mi».', mide: ['ほん'] },
          { t: 'completar', ja: '＿-の でんわ-です-か。', es: '¿De quién es el teléfono?', opciones: ['だれ', 'どこ', 'なん'], porque: 'だれ pregunta por la persona.', mide: ['だれ', 'でんわ'] },
          { t: 'escribir', es: 'Libro', ja: 'ほん', porque: 'Es el mismo 本 de 日本.', mide: ['ほん', 'ほ'] },
        ] },
      { titulo: 'やゆよ', nombre: 'La fila de la «y»', dibujo: 'dibujos/letra-ya', logro: 'leer la fila de la «y» y oír la altura de tres palabras', kana: ['や', 'ゆ', 'よ'], palabras: ['やま', 'ゆき', 'へや', 'やすみ'], con: ['oido'],
        practica: [
          { t: 'parejas', pide: 'Y los tres de la «y»', pares: [['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo']], porque: 'Solo hay tres: no existen «yi» ni «ye».', mide: ['や', 'ゆ', 'よ'] },
        ] },
      { titulo: 'わたし-の ともだち', nombre: 'Presentar a tu gente', dibujo: 'dibujos/telefono', palabras: ['かれ', 'メール'], con: ['errores', 'hablar', 'cultura'],
        practica: [
          { t: 'elegir', pide: 'Le presentas a Ken a tu profesora. ¿Cuál es la forma amable?', opciones: ['こちら-は ケン-さん-です。', 'かれ-は ケン-です。', 'ケン-の こちら-です。'], porque: 'こちらは… es la forma amable de presentar.', mide: ['こちら', 'かれ', 'かのじょ'] },
          { t: 'parejas', pide: 'Une cada palabra', pares: [['ともだち', 'amigo'], ['かぞく', 'familia'], ['ばんごう', 'número'], ['メール', 'correo']], porque: 'でんわの ばんごう es el número de teléfono.', mide: ['ともだち', 'かぞく', 'ばんごう', 'メール'] },
          { t: 'ordenar', es: 'Es mi amigo.', ja: 'わたし-の ともだち-です。', porque: 'わたしの es «mi», y va delante.', mide: ['ともだち'] },
        ] },
    ],
    hablar: { pide: 'Presenta a alguien de tu familia o a un amigo.', modelo: [{ ja: 'こちら-は ルイス-さん-です。 わたし-の ともだち-です。', es: 'Este es Luis. Es amigo mío.' }] },
    cultura: { titulo: 'El grupo por delante', texto: 'El mismo の sirve para decir a qué grupo pertenece alguien. En el trabajo es normal decir primero la empresa y después el nombre propio.' },
    fuentes: [ACENTO, TEMAS],
  },
  {
    id: 8, titulo: 'もういちど おねがいします', nombre: 'Salir del paso cuando no entiendes', logro: 'presentarme y pedir que me repitan',
    escenas: [{
      momento: 'noche', cuenta: 'Última hora. La señora Mori habla deprisa y Sara se pierde, pero sabe qué hacer.',
      lineas: [
        { quien: 'mori', ja: 'サラ-さん、 にほんご-は わかります-か。', es: 'Sara, ¿entiendes el japonés?' }, { quien: 'sara', ja: 'すみません、 もういちど おねがいします。', es: 'Perdone, ¿puede repetirlo?' },
        { quien: 'mori', ja: 'にほんご-は、 わかります-か。', es: '¿Entiendes… el japonés?' }, { quien: 'sara', ja: 'はい、 すこし わかります。', es: 'Sí, entiendo un poco.' },
      ],
    }, {
      momento: 'noche', cuenta: 'A la señora Mori le ha gustado la respuesta, y Sara contesta como lo haría alguien de allí.',
      lineas: [
        { quien: 'mori', ja: 'じょうず-です-ね。', es: '¡Qué bien se te da!' }, { quien: 'sara', ja: 'いいえ、 まだまだ-です。', es: 'Qué va, todavía me falta mucho.' },
      ],
    }],
    video: { titulo: 'Tres frases salvavidas', planos: [
      { voz: 'Tarde o temprano te vas a perder en una conversación. Hoy aprendes a salir del paso.' },
      { voz: 'Mou ichido es otra vez. Onegai shimasu, por favor.', ja: 'もういちど おねがいします。', es: 'Otra vez, por favor.', marca: 'もういちど', quien: 'sara' },
      { voz: 'Si van muy deprisa, cambia el principio. Yukkuri: despacio.', ja: 'ゆっくり おねがいします。', es: 'Despacio, por favor.', marca: 'ゆっくり', quien: 'sara' },
      { voz: 'Con un país y go hacemos el idioma. Nihongo, japonés.', ja: 'にほんご', es: 'idioma japonés', marca: 'にほんご' },
      { voz: 'Supeingo, español.', ja: 'スペイン-ご', es: 'idioma español', marca: 'ご' },
      { voz: 'Wakarimasu es entiendo. Con sukoshi delante, entiendo un poco.', ja: 'すこし わかります。', es: 'Entiendo un poco.', marca: 'すこし', quien: 'sara' },
      { voz: 'Te dirán jouzu desu ne: qué bien se te da. Lo natural es no darlo por hecho.', ja: 'じょうず-です-ね。', es: '¡Qué bien se te da!', marca: 'ね', quien: 'mori' },
      { voz: 'Mada mada desu: todavía me falta mucho. Y con esto, ya puedes presentarte de principio a fin.', ja: 'まだまだ-です。', es: 'Todavía me falta mucho.', quien: 'sara' },
    ] },
    ejemplos: [
      { ja: 'すみません、 もういちど おねがいします。', es: 'Perdone, ¿puede repetirlo?' }, { ja: 'ゆっくり おねがいします。', es: 'Más despacio, por favor.' }, { ja: 'えいご-は わかります-か。', es: '¿Entiendes el inglés?' },
      { ja: 'はい、 すこし わかります。', es: 'Sí, entiendo un poco.' }, { ja: 'どうぞ よろしく おねがいします。', es: 'Un placer. (con más respeto)' },
    ],
    compara: { es: '¿Entiendes el japonés?', ja: 'にほんご-は わかります-か。', texto: 'わかります es el primer verbo de verdad que ves. También va al final, y no hace falta decir «yo» ni «tú»: se sobreentiende.' },
    errores: [
      { mal: 'はい、 じょうず-です。', bien: 'いいえ、 まだまだ-です。', porque: 'じょうず se dice de los demás. Aplicártelo a ti suena presumido.' },
      { mal: 'にほん-は わかります。', bien: 'にほんご-は わかります。', porque: 'にほん es el país. El idioma lleva ご.' },
      { mal: 'はい、 はい。', bien: 'もういちど おねがいします。', porque: 'Decir que sí sin haber entendido sale caro. Pedir que repitan es de buena educación.' },
    ],
    oido: { palabras: ['にほんご', 'すこし', 'ゆっくり'], texto: 'La っ pequeña de ゆっくり es un golpe en silencio: yu, pausa, ku, ri. Si te la saltas, la palabra no se reconoce.' },
    partes: [
      { titulo: 'もういちど', nombre: 'Cuando te pierdes', dibujo: 'dibujos/letra-pregunta', logro: 'pedir que me repitan algo', escena: 0, palabras: ['にほんご', 'わかります', 'もういちど', 'おねがいします', 'すこし'],
        practica: [
          { t: 'oir', ja: 'もういちど おねがいします。', opciones: ['Otra vez, por favor', 'Más despacio, por favor', 'Entiendo un poco'], porque: 'もういちど es «otra vez».', mide: ['もういちど', 'おねがいします'] },
          { t: 'ordenar', es: 'Sí, entiendo un poco.', ja: 'はい、 すこし わかります。', porque: 'すこし va delante de わかります.', mide: ['すこし', 'わかります'] },
          { t: 'elegir', pide: 'No has oído bien lo que te han dicho.', opciones: ['もういちど おねがいします。', 'はじめまして。', 'またね。'], porque: 'もういちど es «otra vez».', mide: ['もういちど'] },
        ] },
      { titulo: 'らりるれろ', nombre: 'La fila de la «r»', dibujo: 'dibujos/letra-ra', logro: 'leer la fila de la «r»', kana: ['ら', 'り', 'る', 'れ', 'ろ'], palabras: ['さくら', 'とり', 'くるま', 'いろ'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro']], porque: 'La «r» siempre suave, como en «pera».', mide: ['ら', 'り', 'る', 'れ', 'ろ'] },
          { t: 'escribir', es: 'Un poco', ja: 'すこし', porque: 'す, こ, し.', mide: ['すこし', 'す', 'こ', 'し'] },
        ] },
      { titulo: 'まだまだ-です', nombre: 'Tres frases salvavidas', dibujo: 'dibujos/tortuga', logro: 'decir cuánto entiendo y pedir calma', escena: 1, palabras: ['じょうず', 'まだまだ', 'ゆっくり', 'えいご'], con: ['video', 'ejemplos', 'compara'],
        practica: [
          { t: 'elegir', pide: 'Te hablan demasiado rápido.', opciones: ['ゆっくり おねがいします。', 'じょうず-です-ね。', 'どうぞ。'], porque: 'ゆっくり es «despacio».', mide: ['ゆっくり', 'おねがいします'] },
          { t: 'completar', ja: 'スペイン-＿-は わかります-か。', es: '¿Entiendes el español?', opciones: ['ご', 'じん', 'の'], porque: 'País + ご: el idioma. País + じん: la persona.', mide: ['わかります'] },
          { t: 'elegir', pide: 'Te dicen «じょうずですね». ¿Qué contestas?', opciones: ['いいえ、 まだまだ-です。', 'はい、 そう-です。', 'ごめんなさい。'], porque: 'Quitarse importancia es lo natural.', mide: ['じょうず', 'まだまだ'] },
          { t: 'elegir', pide: '¿De qué idioma hablan?', ja: 'えいご-です-か。', opciones: ['Del inglés', 'Del japonés', 'Del español'], porque: 'えいご es el idioma inglés.', mide: ['えいご', 'にほんご'] },
        ] },
      { titulo: 'わをん', nombre: 'わ, を y ん: los tres últimos', dibujo: 'dibujos/letra-wa', logro: 'leer todos los hiragana básicos', kana: ['わ', 'を', 'ん'], palabras: ['かわ', 'にわ', 'てんき', 'おんせん'],
        practica: [
          { t: 'parejas', pide: 'Une cada kana con su sonido', pares: [['わ', 'wa'], ['を', 'o (partícula)'], ['ん', 'n']], porque: 'を suena igual que お y solo se usa como partícula. ん es la única consonante suelta.', mide: ['わ', 'を', 'ん'] },
          { t: 'escribir', es: 'Yo', ja: 'わたし', porque: 'わ, た, し: tres golpes.', mide: ['わたし', 'わ', 'た', 'し'] },
          { t: 'escribir', es: 'Japón', ja: 'にほん', porque: 'に, ほ, ん: la ん también dura un golpe.', mide: ['にほん', 'に', 'ほ', 'ん'] },
        ] },
      { titulo: 'よろしく おねがいします', nombre: 'Tu presentación completa', dibujo: 'dibujos/torii', con: ['errores', 'oido', 'hablar', 'cultura'],
        practica: [
          { t: 'ordenar', es: 'Encantado. Yo soy Luis.', ja: 'はじめまして。 わたし-は ルイス-です。', porque: 'Es el principio de tu presentación completa.', mide: ['はじめまして', 'わたし'] },
          { t: 'elegir', pide: 'Quieres saber de qué país es Ken.', opciones: ['お-くに-は どこ-です-か。', 'お-しごと-は なん-です-か。', 'お-なまえ-は？'], porque: 'くに es «país» y どこ, «dónde».', mide: ['くに', 'どこ'] },
          { t: 'elegir', pide: '¿Cuál es el idioma?', opciones: ['にほんご', 'にほんじん', 'にほん'], porque: 'ご para el idioma, じん para la persona.', mide: ['にほんご'] },
          { t: 'elegir', pide: '¿Cómo acabas tu presentación?', opciones: ['どうぞ よろしく おねがいします。', 'まだまだ-です。', 'ごめんなさい。'], porque: 'Con おねがいします, よろしく tiene más respeto.', mide: ['よろしく', 'おねがいします'] },
        ] },
    ],
    hablar: { pide: 'Preséntate de principio a fin: saludo, nombre, país, a qué te dedicas y despedida.', modelo: [{ ja: 'はじめまして。 サラ-です。', es: 'Encantada. Soy Sara.' }, { ja: 'スペイン-じん-です。 がくせい-です。', es: 'Soy española. Soy estudiante.' }, { ja: 'どうぞ よろしく おねがいします。', es: 'Un placer.' }] },
    cultura: { titulo: 'じょうずですね', texto: 'Te lo dirán con solo saludar en japonés. No es que ya hables perfecto: es una forma amable de animarte. Sonríe y contesta まだまだです.' },
    fuentes: [ACENTO, TEMAS],
  },
];
export const TEMAS1: Tema[] = BASE.map((t) => ({ ...t, partes: t.partes.map((p) => ({ ...p, reto: RETOS1[p.titulo], gramatica: GRAMATICA1[p.titulo] })) }));
/** Las lecciones que se hacen, en orden: 1.1, 1.2… */
export const SECCION1 = repartir(1, TEMAS1);
