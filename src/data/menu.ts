/** Pestañas del menú lateral. El carácter hace de icono y ya enseña una palabra. */
export const menu = [
  { ruta: '/app/', nombre: 'Inicio', icono: '家' },
  { ruta: '/app/camino/', nombre: 'Camino', icono: '道' },
  { ruta: '/app/kana/', nombre: 'Kana', icono: 'あ' },
  { ruta: '/app/kanji/', nombre: 'Kanji', icono: '字' },
  { ruta: '/app/vocabulario/', nombre: 'Vocabulario', icono: '語' },
  { ruta: '/app/clasificacion/', nombre: 'Clasificación', icono: '位' },
  { ruta: '/app/perfil/', nombre: 'Perfil', icono: '私' },
] as const;
