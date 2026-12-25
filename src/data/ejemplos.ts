/** Datos inventados para enseñar cómo serán las pestañas. No son progreso real. Japonés pendiente de revisión nativa. */
const COLUMNAS: [hira: string, kata: string, lee: string][] = [
  ['あいうえお', 'アイウエオ', 'a i u e o'], ['かきくけこ', 'カキクケコ', 'ka ki ku ke ko'], ['さしすせそ', 'サシスセソ', 'sa shi su se so'], ['たちつてと', 'タチツテト', 'ta chi tsu te to'],
  ['なにぬねの', 'ナニヌネノ', 'na ni nu ne no'], ['はひふへほ', 'ハヒフヘホ', 'ha hi fu he ho'], ['まみむめも', 'マミムメモ', 'ma mi mu me mo'], ['や ゆ よ', 'ヤ ユ ヨ', 'ya - yu - yo'],
  ['らりるれろ', 'ラリルレロ', 'ra ri ru re ro'], ['わ   を', 'ワ   ヲ', 'wa - - - o'], ['ん    ', 'ン    ', 'n - - - -'],
];
const BIEN = 'あいうえおかきくけこわたし', CURSO = 'さすせそなにはもん';
/** De arriba abajo y columna a columna; `null` es un hueco de la tabla. */
export const KANA = COLUMNAS.flatMap(([h, k, l]) => [...h].map((hira, i) => (hira === ' ' ? null : { hira, kata: [...k][i], lee: l.split(' ')[i], estado: BIEN.includes(hira) ? 'bien' : CURSO.includes(hira) ? 'curso' : 'nada' })));

/** `numeros`: cuánto se aparta del inicio de cada trazo su número. */
export const KANJI: { ja: string; significado: string; kun: string; on: string; palabra: string; lectura: string; quiere: string; trazos: string[]; numeros: [number, number][] }[] = [
  { ja: '人', significado: 'Persona', kun: 'ひと', on: 'ジン、ニン', palabra: '日本人', lectura: 'にほんじん', quiere: 'persona japonesa', trazos: ['M50 14C48 46 38 68 12 86', 'M47 44C56 64 70 78 90 85'], numeros: [[-9, 0], [11, -2]] },
  { ja: '日', significado: 'Sol, día', kun: 'ひ、か', on: 'ニチ、ジツ', palabra: '毎日', lectura: 'まいにち', quiere: 'cada día', trazos: ['M28 15V87', 'M28 15H72V87', 'M28 50H72', 'M28 84H72'], numeros: [[-9, 4], [10, -8], [10, -8], [10, -8]] },
  { ja: '本', significado: 'Libro, origen', kun: 'もと', on: 'ホン', palabra: '日本', lectura: 'にほん', quiere: 'Japón', trazos: ['M14 32H86', 'M50 10V92', 'M48 34C40 54 28 66 10 76', 'M52 34C60 54 72 66 90 76', 'M35 73H65'], numeros: [[0, -9], [-9, 0], [-13, 4], [14, 4], [-6, 8]] },
  { ja: '木', significado: 'Árbol', kun: 'き', on: 'モク、ボク', palabra: '木曜日', lectura: 'もくようび', quiere: 'jueves', trazos: ['M12 36H88', 'M50 10V92', 'M48 38C40 58 28 70 10 80', 'M52 38C60 58 72 70 90 80'], numeros: [[0, -9], [-9, 0], [-13, 4], [14, 4]] },
  { ja: '山', significado: 'Montaña', kun: 'やま', on: 'サン', palabra: '富士山', lectura: 'ふじさん', quiere: 'monte Fuji', trazos: ['M50 14V82', 'M20 42V83H80', 'M80 42V83'], numeros: [[-9, 2], [-9, 0], [9, 0]] },
  { ja: '川', significado: 'Río', kun: 'かわ', on: 'セン', palabra: '小川', lectura: 'おがわ', quiere: 'arroyo', trazos: ['M24 17C25 50 23 70 12 88', 'M50 22V74', 'M78 14V90'], numeros: [[-9, 2], [-9, 0], [-9, 2]] },
];

export const NIVELES = ['No aprendida', 'En curso', 'Casi aprendida', 'Aprendida'];
/** Acento: cabeza 1 en 猫 y 本, 2 en 犬, 3 en 先生, y plano en 水 y 学生. */
export const PALABRAS = [
  { ja: '猫', moras: ['ね', 'こ'], altas: [true, false], despues: false, significado: 'gato', nivel: 3, frase: '<ruby>猫<rt>ねこ</rt></ruby>が います。', traduccion: 'Hay un gato.' },
  { ja: '水', moras: ['み', 'ず'], altas: [false, true], despues: true, significado: 'agua', nivel: 3, frase: '<ruby>水<rt>みず</rt></ruby>を ください。', traduccion: 'Agua, por favor.' },
  { ja: '学生', moras: ['が', 'く', 'せ', 'い'], altas: [false, true, true, true], despues: true, significado: 'estudiante', nivel: 2, frase: 'わたしは <ruby>学生<rt>がくせい</rt></ruby>です。', traduccion: 'Soy estudiante.' },
  { ja: '犬', moras: ['い', 'ぬ'], altas: [false, true], despues: false, significado: 'perro', nivel: 2, frase: '<ruby>犬<rt>いぬ</rt></ruby>が すきです。', traduccion: 'Me gustan los perros.' },
  { ja: '本', moras: ['ほ', 'ん'], altas: [true, false], despues: false, significado: 'libro', nivel: 1, frase: '<ruby>本<rt>ほん</rt></ruby>を よみます。', traduccion: 'Leo un libro.' },
  { ja: '先生', moras: ['せ', 'ん', 'せ', 'い'], altas: [false, true, true, false], despues: false, significado: 'docente', nivel: 0, frase: '<ruby>先生<rt>せんせい</rt></ruby>は にほんじんです。', traduccion: 'La profesora es japonesa.' },
];

export const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
/** Puntos acumulados cada día. */
export const CARRERA = [
  { alias: 'Grulla', cara: '鶴', color: '#ff9dc4', dias: [120, 210, 330, 420, 520, 600, 690] },
  { alias: 'Tú', cara: '私', color: '#ffffff', dias: [30, 80, 190, 330, 450, 560, 640] },
  { alias: 'Tanuki', cara: '狸', color: '#f0a35c', dias: [90, 240, 300, 410, 470, 530, 585] },
  { alias: 'Bambú', cara: '竹', color: '#6fd6a0', dias: [150, 190, 260, 300, 390, 430, 510] },
  { alias: 'Farol', cara: '灯', color: '#ff8a78', dias: [60, 130, 210, 280, 310, 400, 455] },
  { alias: 'Koi', cara: '鯉', color: '#8fc7ff', dias: [100, 160, 170, 240, 330, 350, 370] },
];
export const TOTALES: Record<string, number> = { Grulla: 3120, 'Tú': 1480, Tanuki: 4260, 'Bambú': 2240, Farol: 1910, Koi: 2870 };
