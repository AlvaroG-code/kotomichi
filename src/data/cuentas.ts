/**
 * Datos públicos de las cuentas. Llegan al compilar, desde .env o desde las variables de GitHub Actions.
 * La clave «publicable» puede verla cualquiera: quien protege los datos son las reglas de supabase/migrations.
 * La clave secreta no se usa en ninguna parte de la web.
 */
const e = import.meta.env;
export const URL_DATOS: string = e.PUBLIC_SUPABASE_URL ?? '', CLAVE_PUBLICA: string = e.PUBLIC_SUPABASE_KEY ?? '';
if (CLAVE_PUBLICA && !CLAVE_PUBLICA.startsWith('sb_publishable_')) throw new Error('PUBLIC_SUPABASE_KEY tiene que ser la clave publicable (sb_publishable_…). La secreta no puede ir en la web.');
/** Quién responde de los datos, para la política de privacidad. */
export const RESPONSABLE: string = e.PUBLIC_RESPONSABLE ?? '', CONTACTO: string = e.PUBLIC_CONTACTO ?? '';
/** Sin responsable ni contacto no se pueden pedir datos a nadie: las cuentas no se abren. */
export const abiertas = !!(URL_DATOS && CLAVE_PUBLICA && RESPONSABLE && CONTACTO);
/** Entrar con un enlace por correo necesita un dominio para enviar los mensajes. */
export const conCorreo = e.PUBLIC_CUENTA_CORREO === 'si';
/** En España se puede dar permiso para usar los datos propios desde los 14 años (artículo 7 de la LOPDGDD). */
export const EDAD = 14;
export const AVATARES = [
  { id: 'gato', ja: '猫', nombre: 'Gato' }, { id: 'perro', ja: '犬', nombre: 'Perro' }, { id: 'pajaro', ja: '鳥', nombre: 'Pájaro' },
  { id: 'pez', ja: '魚', nombre: 'Pez' }, { id: 'luna', ja: '月', nombre: 'Luna' }, { id: 'flor', ja: '花', nombre: 'Flor' },
] as const;
