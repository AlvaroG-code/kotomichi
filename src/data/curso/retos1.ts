/**
 * Los retos de la sección 1: preguntas de pensar y conversaciones. Van detrás de la práctica de cada lección, por su título.
 * Como en todo el curso, la primera opción es la buena. En una conversación, `pista` sale al fallar.
 */
import type { Ejercicio } from './tipos';

const FALLO = '¿Cuál de estas frases tiene un fallo?';
export const RETOS1: Record<string, Ejercicio[]> = {
  おはよう: [
    { t: 'elegir', pide: 'Yui es tu amiga y son las ocho de la mañana. ¿Qué suena más natural?', opciones: ['おはよう', 'おはようございます', 'こんばんは'], porque: 'Con una amiga basta おはよう. Con ございます sonaría distante.', mide: ['おはよう'] },
    { t: 'elegir', pide: '¿En qué orden los dirías a lo largo de un día?', opciones: ['おはよう、 こんにちは、 こんばんは', 'こんにちは、 おはよう、 こんばんは', 'こんばんは、 こんにちは、 おはよう'], porque: 'Mañana, tarde y noche.', mide: ['おはよう', 'こんにちは', 'こんばんは'] },
    { t: 'elegir', pide: '¿Cuándo dirías esto?', ja: 'おはようございます。', opciones: ['Al llegar a clase a las nueve, a tu profesor', 'Al cruzarte con un amigo por la tarde', 'Al irte a la cama'], porque: 'Es por la mañana y con respeto.', mide: ['おはようございます'] },
    { t: 'ordenar', es: 'Ken, buenas tardes.', ja: 'ケン-さん、 こんにちは。', tambien: 'こんにちは。 ケン-さん', porque: 'Lo normal es llamar a la persona y luego saludar.', mide: ['こんにちは'] },
  ],
  またね: [
    { t: 'elegir', pide: 'Un compañero se muda a otro país y no sabes cuándo volverás a verlo.', opciones: ['さようなら', 'またね', 'おはよう'], porque: 'Aquí sí: さようなら es para una despedida larga.', mide: ['さようなら'] },
    { t: 'elegir', pide: 'Cenas en casa de Yui y luego ella se va a dormir. ¿Qué dices al llegar y al irte?', opciones: ['こんばんは、 おやすみなさい', 'おやすみなさい、 こんばんは', 'こんばんは、 こんにちは'], porque: 'こんばんは abre la noche y おやすみなさい la cierra.', mide: ['こんばんは', 'おやすみなさい'] },
    { t: 'escribir', es: 'Hasta luego (a un amigo)', ja: 'またね', porque: 'ま, た, ね: tres golpes.', mide: ['またね'] },
    { t: 'charla', con: 'yui', pide: 'Te encuentras con Yui por la noche, charláis un rato y os despedís.', turnos: [
      { ja: 'こんばんは。', es: 'Buenas noches.', opciones: ['こんばんは。', 'おやすみなさい。', 'おはよう。'], pista: 'Acabáis de encontraros, así que toca un saludo de llegada.' },
      { ja: 'またね。', es: 'Hasta luego.', opciones: ['またね。', 'こんにちは。', 'おはようございます。'], pista: 'Yui se está despidiendo de ti.' },
      { pasa: 'Yui bosteza y dice que se va directa a la cama.', opciones: ['おやすみなさい。', 'こんばんは。', 'こんにちは。'], pista: 'Despide a alguien que se va a dormir.' },
    ], porque: 'Has saludado al llegar y te has despedido de dos maneras.', mide: ['こんばんは', 'またね', 'おやすみなさい'] },
  ],
  ごめんなさい: [
    { t: 'elegir', pide: 'Una desconocida te devuelve la cartera que se te ha caído.', opciones: ['ありがとうございます', 'ごめんなさい', 'どうぞ'], porque: 'No la conoces y te ha hecho un favor: gracias, y con respeto.', mide: ['ありがとうございます'] },
    { t: 'ordenar', es: 'No, no pasa nada.', ja: 'いいえ、 だいじょうぶ。', porque: 'いいえ delante, igual que nuestro «no, tranquilo».', mide: ['いいえ', 'だいじょうぶ'] },
    { t: 'elegir', pide: 'Vuelve a la escena. ¿Quién dice esto, y para qué?', ja: 'どうぞ。', opciones: ['Sara, al devolver el cuaderno', 'Ken, para dar las gracias', 'Sara, para disculparse'], porque: 'どうぞ acompaña a lo que entregas.', mide: ['どうぞ'] },
  ],
  すみません: [
    { t: 'elegir', pide: 'La señora Mori te cede el paso y dice «どうぞ». ¿Qué le respondes?', opciones: ['どうも ありがとうございます。', 'どうぞ。', 'いいえ、 ごめんなさい。'], porque: 'Ella ofrece con どうぞ y tú agradeces con どうも.', mide: ['どうも', 'ありがとうございます'] },
    { t: 'elegir', pide: '¿Para qué sirve esta palabra?', ja: 'すみません。', opciones: ['Para disculparte y para llamar a alguien', 'Solo para pedir perdón por algo grave', 'Para ofrecer algo'], porque: 'Para algo grave es mejor ごめんなさい.', mide: ['すみません'] },
    { t: 'ordenar', es: 'Perdón, ¿estás bien?', ja: 'すみません、 だいじょうぶ？', porque: 'Primero te disculpas y luego preguntas.', mide: ['すみません', 'だいじょうぶ'] },
  ],
  'どうも ありがとう': [
    { t: 'elegir', pide: 'Rozas a alguien en el metro, sin hacerle daño. ¿Qué es lo más normal?', opciones: ['すみません', 'どうぞ', 'ありがとう'], porque: 'Es una molestia pequeña: basta すみません.', mide: ['すみません'] },
    { t: 'elegir', pide: 'Un amigo quería dar las gracias y ha dicho «どうぞ». ¿Qué tenía que decir?', opciones: ['どうも', 'いいえ', 'はい'], porque: 'Se parecen, pero どうも agradece y どうぞ ofrece.', mide: ['どうも', 'どうぞ'] },
    { t: 'charla', con: 'ken', pide: 'Chocas con Ken en un pasillo y se le caen los papeles.', turnos: [
      { pasa: 'Los papeles están por el suelo. Habla tú primero.', opciones: ['ごめんなさい。', 'おはよう。', 'ありがとう。'], pista: 'Le has causado una molestia de verdad.' },
      { ja: 'だいじょうぶ。', es: 'No pasa nada.', pasa: 'Recoges sus papeles y se los das.', opciones: ['どうぞ。', 'さようなら。', 'どういたしまして。'], pista: 'Le estás entregando algo.' },
      { ja: 'ありがとうございます。', es: 'Muchas gracias.', opciones: ['いいえ。', 'はい。', 'ごめんなさい。'], pista: 'Quítale importancia. Aquí はい sonaría raro.' },
    ], porque: 'Disculparte, entregar algo y quitarle importancia: tres palabras cortas.', mide: ['ごめんなさい', 'どうぞ', 'いいえ'] },
  ],
  はじめまして: [
    { t: 'elegir', pide: 'Hoy ves a Ken por segunda vez. ¿Qué ya no le dirías?', opciones: ['はじめまして', 'こんにちは', 'またね'], porque: 'はじめまして es solo para la primera vez.', mide: ['はじめまして'] },
    { t: 'ordenar', es: 'Encantada. Soy Sara.', ja: 'はじめまして。 サラ-です。', porque: 'Primero はじめまして y después tu nombre con です.', mide: ['はじめまして'] },
    { t: 'elegir', pide: 'Eres Luis. ¿Qué contestas?', ja: 'はじめまして。 ケン-です。', opciones: ['はじめまして。 ルイス-です。', 'はじめまして。 ケン-です。', 'またね。 ルイス-です。'], porque: 'Se devuelve el saludo y dices tu nombre, no el suyo.', mide: ['はじめまして'] },
  ],
  'A は B です': [
    { t: 'elegir', pide: 'A esta frase le falta el final. ¿Qué pieza la cierra?', ja: 'わたし-は がくせい', opciones: ['です', 'は', 'さん'], porque: 'です va siempre al final.', mide: ['がくせい'] },
    { t: 'elegir', pide: '¿De quién se habla?', ja: 'ユイ-さん-は がくせい-です。', opciones: ['De Yui', 'De quien habla', 'De un profesor'], porque: 'Lo que va delante de は es el tema: Yui.', mide: ['がくせい'] },
    { t: 'completar', ja: 'もり-さん-＿ せんせい-です。', es: 'La señora Mori es profesora.', opciones: ['は', 'です', 'お'], porque: 'は separa de quién hablas de lo que cuentas.', mide: ['せんせい'] },
  ],
  'サラ-です': [
    { t: 'elegir', pide: FALLO, opciones: ['わたし-は ルイス-さん-です。', 'ルイス-です。', 'ルイス-さん-は せんせい-です。'], porque: 'さん nunca va con uno mismo.', mide: ['わたし'] },
    { t: 'completar', ja: 'ユイ-さん-＿ がくせい-です。', es: 'Yui es estudiante.', opciones: ['は', 'です', 'お'], porque: 'Yui es el tema de la frase.', mide: ['がくせい'] },
    { t: 'charla', con: 'yui', pide: 'Primer día en el intercambio. Tú eres Luis, y eres profesor.', turnos: [
      { ja: 'はじめまして。 ユイ-です。', es: 'Encantada. Soy Yui.', opciones: ['はじめまして。 ルイス-です。', 'はじめまして。 ルイス-さん-です。', 'さようなら。 ルイス-です。'], pista: 'Acabáis de conoceros, y a ti no te pones さん.' },
      { ja: 'わたし-は がくせい-です。', es: 'Yo soy estudiante.', opciones: ['わたし-は せんせい-です。', 'わたし-は がくせい-です。', 'お-なまえ-は？'], pista: 'Cuéntale lo que eres tú. Recuerda que haces de profesor.' },
      { ja: 'どうぞ よろしく。', es: 'Un placer.', opciones: ['よろしく。', 'いいえ。', 'ごめんなさい。'], pista: 'Se devuelve igual.' },
    ], porque: 'Ya te has presentado de principio a fin.', mide: ['はじめまして', 'せんせい', 'よろしく'] },
  ],
  'お-くに-は？': [
    { t: 'elegir', pide: '¿Es una pregunta o una respuesta?', ja: 'にほんじん-です。', opciones: ['Una respuesta, porque no acaba en か', 'Una pregunta, porque acaba en です', 'Las dos cosas'], porque: 'Sin か al final, afirma.', mide: ['にほんじん'] },
    { t: 'ordenar', es: '¿De qué país eres?', ja: 'お-くに-は どこ-です-か。', porque: 'お de respeto, el tema con は, y la pregunta al final.', mide: ['くに', 'どこ'] },
    { t: 'elegir', pide: 'Ken contesta esto. ¿Qué le habían preguntado?', ja: 'はい、 にほんじん-です。', opciones: ['にほんじん-です-か。', 'お-くに-は どこ-です-か。', 'お-なまえ-は？'], porque: 'はい solo contesta a preguntas de sí o no.', mide: ['にほんじん'] },
  ],
  'スペイン-じん-です': [
    { t: 'elegir', pide: 'Sofía nació en Buenos Aires. ¿Cómo lo dice ella?', opciones: ['アルゼンチン-じん-です。', 'アルゼンチン-さん-です。', 'アルゼンチン-です-か。'], porque: 'País + じん + です.', mide: ['アルゼンチン'] },
    { t: 'ordenar', es: 'Luis es mexicano.', ja: 'ルイス-さん-は メキシコ-じん-です。', porque: 'Tema con は, y después el país con じん.', mide: ['メキシコ'] },
    { t: 'elegir', pide: 'Eres de Perú y te preguntan esto. ¿Qué contestas?', ja: 'コロンビア-じん-です-か。', opciones: ['いいえ、 ペルー-じん-です。', 'はい、 ペルー-じん-です。', 'いいえ、 コロンビア-じん-です。'], porque: 'Primero いいえ, porque no aciertan, y luego lo correcto.', mide: ['ペルー', 'コロンビア'] },
  ],
  日本人: [
    { t: 'elegir', pide: 'Y 人 cuando va solo, ¿cómo se lee?', opciones: ['ひと', 'じん', 'にほん'], porque: 'Solo se lee ひと. Pegado a un país se lee じん.', mide: ['ひと'] },
    { t: 'elegir', pide: FALLO, opciones: ['わたし-は にほん-です。', 'わたし-は にほんじん-です。', 'くに-は にほん-です。'], porque: 'わたしは にほんです diría que tú eres Japón entero.', mide: ['にほん', 'にほんじん'] },
    { t: 'charla', con: 'ken', pide: 'Ken y tú miráis el mapa. Tú eres de España.', turnos: [
      { ja: 'お-くに-は どこ-です-か。', es: '¿De qué país eres?', opciones: ['スペイン-です。', 'スペイン-です-か。', 'にほん-です。'], pista: 'Responde con tu país, sin preguntar nada.' },
      { ja: 'サラ-さん-は メキシコ-じん-です-か。', es: '¿Sara es mexicana?', pasa: 'Ken mira a Sara, que es española como tú.', opciones: ['いいえ、 スペイン-じん-です。', 'はい、 スペイン-じん-です。', 'いいえ、 メキシコ-じん-です。'], pista: 'Ken se equivoca de país.' },
      { pasa: 'Ahora pregúntale tú si es japonés.', opciones: ['ケン-さん-は にほんじん-です-か。', 'ケン-さん-は にほん-です-か。', 'ケン-さん-は にほんじん-です。'], pista: 'Hace falta じん para la persona y か para preguntar.' },
    ], porque: 'Has respondido, has corregido y has preguntado.', mide: ['スペイン', 'にほんじん'] },
  ],
  'お-しごと-は？': [
    { t: 'elegir', pide: 'Eres universitario. ¿Cómo respondes?', ja: 'お-しごと-は なん-です-か。', opciones: ['だいがくせい-です。', 'なん-です。', 'だいがくせい-です-か。'], porque: 'La respuesta ocupa el hueco de なん, y sin か.', mide: ['だいがくせい', 'しごと'] },
    { t: 'completar', ja: 'お-くに-は ＿-です-か。', es: '¿De qué país eres?', opciones: ['どこ', 'なん', 'そう'], porque: 'Para un lugar, どこ. なん es para cosas.', mide: ['どこ', 'なん'] },
    { t: 'ordenar', es: 'Ken trabaja en una empresa.', ja: 'ケン-さん-は かいしゃいん-です。', porque: 'Tema con は, lo que es y です.', mide: ['かいしゃいん'] },
  ],
  'なん-です-か': [
    { t: 'elegir', pide: 'Eres dependiente y te preguntan esto.', ja: 'いしゃ-です-か。', opciones: ['いいえ、 てんいん-です。', 'はい、 てんいん-です。', 'いいえ、 いしゃ-です。'], porque: 'いいえ y después lo que sí eres.', mide: ['いしゃ', 'てんいん'] },
    { t: 'elegir', pide: 'Esta es la respuesta. ¿Cuál era la pregunta?', ja: 'かいしゃいん-です。', opciones: ['お-しごと-は なん-です-か。', 'お-くに-は どこ-です-か。', 'お-なまえ-は？'], porque: 'かいしゃいん es una ocupación, así que preguntaban por しごと.', mide: ['しごと', 'かいしゃいん'] },
    { t: 'ordenar', es: 'Yui es universitaria.', ja: 'ユイ-さん-は だいがくせい-です。', porque: 'El orden es el de siempre.', mide: ['だいがくせい'] },
  ],
  'こうこうせい-です': [
    { t: 'elegir', pide: 'Tu hermano tiene 16 años y va al instituto. ¿Qué es?', opciones: ['こうこうせい', 'だいがくせい', 'かいしゃいん'], porque: 'こうこう es el instituto, y だいがく, la universidad.', mide: ['こうこうせい'] },
    { t: 'elegir', pide: 'Hablas de tu propio trabajo. ¿Cuál suena mal?', opciones: ['お-しごと-は エンジニア-です。', 'しごと-は エンジニア-です。', 'エンジニア-です。'], porque: 'La お de respeto es para el trabajo de los demás.', mide: ['しごと', 'エンジニア'] },
    { t: 'completar', ja: 'お-しごと-は エンジニア-です-＿。', es: '¿Trabajas de ingeniera?', opciones: ['か', 'は', 'お'], porque: 'か al final, y ya es una pregunta.', mide: ['エンジニア'] },
    { t: 'charla', con: 'mori', pide: 'La señora Mori quiere saber más de ti. Eres ingeniero y eres español.', turnos: [
      { ja: 'お-しごと-は なん-です-か。', es: '¿A qué te dedicas?', opciones: ['エンジニア-です。', 'スペイン-じん-です。', 'せんせい-です。'], pista: 'Pregunta por tu trabajo.' },
      { ja: 'スペイン-じん-です-か。', es: '¿Eres español?', opciones: ['はい、 そう-です。', 'いいえ、 そう-です。', 'はい、 なん-です。'], pista: 'Sí lo eres. Confírmalo sin repetir la palabra.' },
      { pasa: 'Ahora te interesa saber a qué se dedica ella.', opciones: ['お-しごと-は なん-です-か。', 'お-くに-は どこ-です-か。', 'お-なまえ-は なん-です-か。'], pista: 'Busca la palabra «trabajo».' },
    ], porque: 'Preguntar de vuelta es lo que convierte un interrogatorio en una charla.', mide: ['しごと', 'エンジニア', 'そう'] },
  ],
  'いぬ？ ねこ？': [
    { t: 'completar', ja: 'ミミ-は いぬ-＿。', es: 'Mimi no es un perro.', opciones: ['じゃないです', 'です', 'です-か'], porque: 'じゃないです ocupa el sitio de です.', mide: ['いぬ'] },
    { t: 'elegir', pide: 'Yui estudia, Sara estudia y tú también. ¿Cómo lo resumes?', opciones: ['みんな がくせい-です。', 'みんな せんせい-です。', 'みんな がくせい-じゃないです。'], porque: 'みんな es «todos».', mide: ['みんな'] },
    { t: 'elegir', pide: 'Te cuentan algo increíble y no te lo crees.', opciones: ['ほんとう-です-か。', 'どこ-です-か。', 'どうぞ よろしく。'], porque: '«¿De verdad?». Lo oirás a todas horas.', mide: ['ほんとう'] },
  ],
  'いぬ-じゃないです': [
    { t: 'elegir', pide: 'Yui dice «がくせいです» y tú también estudias.', opciones: ['わたし-も がくせい-です。', 'わたし-は-も がくせい-です。', 'わたし-も がくせい-じゃないです。'], porque: 'も quita a は y ocupa su sitio.', mide: ['がくせい'] },
    { t: 'elegir', pide: '¿Qué sabes de Ken por esta frase?', ja: 'ケン-さん-は せんせい-じゃないです。', opciones: ['Que no es profesor', 'Que es profesor', 'Que también es profesor'], porque: 'El «no» está al final: hay que escuchar hasta el último golpe.', mide: ['せんせい'] },
    { t: 'charla', con: 'mori', pide: 'La señora Mori te confunde con otra persona. Eres estudiante y español.', turnos: [
      { ja: 'せんせい-です-か。', es: '¿Eres profesor?', opciones: ['いいえ、 がくせい-です。', 'はい、 がくせい-です。', 'いいえ、 せんせい-です。'], pista: 'No aciertan: empieza negando y di lo que sí eres.' },
      { ja: 'メキシコ-じん-です-か。', es: '¿Eres mexicano?', opciones: ['いいえ、 ちがいます。 スペイン-じん-です。', 'はい、 そう-です。 スペイン-じん-です。', 'いいえ、 ちがいます。 メキシコ-じん-です。'], pista: 'Tampoco. Corrígela con calma.' },
      { ja: 'ユイ-さん-は がくせい-です。', es: 'Yui es estudiante.', opciones: ['わたし-も がくせい-です。', 'わたし-は がくせい-じゃないです。', 'みんな せんせい-です。'], pista: 'A ti te pasa lo mismo que a Yui.' },
    ], porque: 'Corregir sin molestar y sumarte con も.', mide: ['ちがいます', 'がくせい'] },
  ],
  'こちら-は ルイス-さん': [
    { t: 'elegir', pide: 'Preguntan por un bolso, y es tuyo.', opciones: ['わたし-の かばん-です。', 'かばん-の わたし-です。', 'わたし-は かばん-です。'], porque: 'Con は dirías que tú eres un bolso.', mide: ['かばん'] },
    { t: 'ordenar', es: 'Este es Ken.', ja: 'こちら-は ケン-さん-です。', porque: 'こちらは… y el nombre con さん, porque es otra persona.', mide: ['こちら'] },
    { t: 'elegir', pide: 'Ves en una foto a alguien que no conoces. ¿Qué preguntas?', opciones: ['だれ-です-か。', 'どこ-です-か。', 'なん-です-か。'], porque: 'Para personas, だれ.', mide: ['だれ'] },
  ],
  'わたし-の ほん': [
    { t: 'elegir', pide: '¿Qué es esto?', ja: 'せんせい-の ほん', opciones: ['El libro del profesor', 'El profesor del libro', 'El libro es profesor'], porque: 'El dueño va delante de の.', mide: ['ほん'] },
    { t: 'completar', ja: 'わたし-の ほん-＿。', es: 'No es mi libro.', opciones: ['じゃないです', 'です', 'です-か'], porque: 'La negación, al final.', mide: ['ほん'] },
    { t: 'elegir', pide: 'Quieres el número de teléfono de un amigo.', opciones: ['でんわ-の ばんごう-は？', 'ばんごう-の でんわ-は？', 'でんわ-は だれ-です-か。'], porque: 'Teléfono の número: «número de teléfono», del revés que en español.', mide: ['でんわ', 'ばんごう'] },
    { t: 'ordenar', es: 'Ella es de mi familia.', ja: 'かのじょ-は わたし-の かぞく-です。', porque: 'わたしの va pegado a かぞく.', mide: ['かのじょ', 'かぞく'] },
  ],
  'わたし-の ともだち': [
    { t: 'elegir', pide: 'Dos の seguidas. ¿Qué es?', ja: 'せんせい-の ともだち-の ほん', opciones: ['El libro del amigo del profesor', 'El profesor del amigo del libro', 'El amigo del libro del profesor'], porque: 'Léelo de atrás hacia delante: libro, del amigo, del profesor.', mide: ['ともだち', 'ほん'] },
    { t: 'ordenar', es: 'No es el bolso de Luis.', ja: 'ルイス-さん-の かばん-じゃないです。', porque: 'Dueño, の, cosa, y la negación al final.', mide: ['かばん'] },
    { t: 'charla', con: 'mori', pide: 'Vas con Luis y os encontráis con la señora Mori, que no lo conoce.', turnos: [
      { pasa: 'Preséntale a Luis.', opciones: ['こちら-は ルイス-さん-です。', 'わたし-は ルイス-です。', 'ルイス-さん-の こちら-です。'], pista: 'Busca la forma amable de decir «este es».' },
      { ja: 'ともだち-です-か。', es: '¿Es un amigo?', opciones: ['はい、 わたし-の ともだち-です。', 'はい、 ともだち-の わたし-です。', 'いいえ、 わたし-の ともだち-です。'], pista: '«Mi» se dice con わたしの, y va delante.' },
      { ja: 'だれ-の かばん-です-か。', es: '¿De quién es el bolso?', pasa: 'Hay un bolso en la silla. Es de Luis.', opciones: ['ルイス-さん-の かばん-です。', 'かばん-の ルイス-さん-です。', 'わたし-の かばん-です。'], pista: 'Primero el dueño y después la cosa.' },
    ], porque: 'Has presentado a un amigo y has dicho de quién es algo.', mide: ['こちら', 'ともだち', 'かばん'] },
  ],
  もういちど: [
    { t: 'elegir', pide: '¿Cómo preguntas a alguien si entiende el japonés?', opciones: ['にほんご-は わかります-か。', 'にほん-は わかります-か。', 'にほんご-です-か。'], porque: 'El idioma lleva ご, y わかります es «entender».', mide: ['にほんご', 'わかります'] },
    { t: 'ordenar', es: 'Perdone, otra vez, por favor.', ja: 'すみません、 もういちど おねがいします。', porque: 'おねがいします cierra la petición.', mide: ['もういちど', 'おねがいします'] },
    { t: 'elegir', pide: 'Sabes algunas frases y te preguntan esto.', ja: 'にほんご-は わかります-か。', opciones: ['はい、 すこし わかります。', 'はい、 にほんじん-です。', 'もういちど わかります。'], porque: 'すこし es sincero y suena bien.', mide: ['すこし'] },
  ],
  'まだまだ-です': [
    { t: 'elegir', pide: '¿Qué pide esta persona?', ja: 'すみません、 ゆっくり おねがいします。', opciones: ['Que hablen más despacio', 'Que lo repitan', 'Que hablen en inglés'], porque: 'Para que lo repitan diría もういちど.', mide: ['ゆっくり'] },
    { t: 'ordenar', es: '¿Entiendes el inglés?', ja: 'えいご-は わかります-か。', porque: 'El idioma es el tema, y el verbo va al final con か.', mide: ['えいご'] },
    { t: 'elegir', pide: 'Ken habla muy bien español y quieres decírselo.', opciones: ['じょうず-です-ね。', 'まだまだ-です。', 'わかります-か。'], porque: 'じょうず se dice de los demás; まだまだ, de uno mismo.', mide: ['じょうず', 'まだまだ'] },
  ],
  'よろしく おねがいします': [
    { t: 'elegir', pide: '¿Cuál de estas presentaciones está bien ordenada?', opciones: ['はじめまして。 ルイス-です。 どうぞ よろしく。', 'どうぞ よろしく。 ルイス-です。 はじめまして。', 'ルイス-です。 さようなら。 はじめまして。'], porque: 'はじめまして abre y よろしく cierra.', mide: ['はじめまして', 'よろしく'] },
    { t: 'charla', con: 'mori', pide: 'Tu primera charla entera. Eres Luis, mexicano y profesor.', turnos: [
      { ja: 'はじめまして。 もり-です。', es: 'Encantada. Soy la señora Mori.', opciones: ['はじめまして。 ルイス-です。', 'はじめまして。 ルイス-さん-です。', 'またね。 ルイス-です。'], pista: 'Es la primera vez que os veis, y a ti no te pones さん.' },
      { ja: 'お-くに-は どこ-です-か。', es: '¿De qué país eres?', opciones: ['メキシコ-です。', 'エンジニア-です。', 'もり-さん-です。'], pista: 'どこ pregunta por un lugar.' },
      { ja: 'お-しごと-は なん-です-か。', es: '¿A qué te dedicas?', pasa: 'Lo dice tan deprisa que no lo has pillado.', opciones: ['すみません、 もういちど おねがいします。', 'はい、 そう-です。', 'おやすみなさい。'], pista: 'No digas que sí sin entender. Pide que lo repita.' },
      { ja: 'お-しごと-は、 なん-です-か。', es: '¿A qué… te dedicas?', pasa: 'Lo repite despacio.', opciones: ['せんせい-です。', 'メキシコ-じん-です。', 'にほんご-です。'], pista: 'しごと es trabajo.' },
      { ja: 'じょうず-です-ね。', es: '¡Qué bien se te da!', opciones: ['いいえ、 まだまだ-です。', 'はい、 じょうず-です。', 'ごめんなさい。'], pista: 'Quítate importancia.' },
      { ja: 'どうぞ よろしく。', es: 'Un placer.', opciones: ['どうぞ よろしく おねがいします。', 'いいえ、 ちがいます。', 'だれ-です-か。'], pista: 'Devuélvelo, y mejor con más respeto.' },
    ], porque: 'Acabas de tener tu primera conversación entera en japonés.', mide: ['はじめまして', 'もういちど', 'まだまだ', 'おねがいします'] },
  ],
};
