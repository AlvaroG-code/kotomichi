/** Verdadero en el hilo aparte donde se pinta el 3D (obrero.ts): ahí no hay página ni `document`. */
export const enHilo = typeof document === 'undefined';
/** En pantallas de móvil el mundo es el mismo, con menos hierba, sombras más pequeñas y texturas a su medida. */
export const ligero = enHilo ? self.name === 'ligero' : matchMedia('(max-width: 52rem)').matches;

/** Lienzo para dibujar texturas. Sirve igual en la página y en el hilo aparte. */
export function lona(w: number, h = w) {
  if (enHilo) return new OffscreenCanvas(w, h) as unknown as HTMLCanvasElement;
  const l = document.createElement('canvas');
  l.width = w; l.height = h;
  return l;
}

/** Las texturas se dibujan con el procesador: con la tarjeta gráfica, el primer dibujo detiene la página más de 100 ms. */
export const A_MANO: CanvasRenderingContext2DSettings = { willReadFrequently: true };

/** Cómo se pide el lienzo del 3D. Three.js recibe el mismo contexto, así que solo se crea una vez. */
export const CONTEXTO = { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false } as const;
/** Sin tarjeta gráfica de verdad, el 3D iría a trompicones: mejor las imágenes. */
export function comprobar(canvas: HTMLCanvasElement | OffscreenCanvas, forzar: boolean) {
  const gl = canvas.getContext('webgl2', CONTEXTO) as WebGL2RenderingContext | null;
  if (!gl) throw new Error('sin WebGL');
  if (forzar) return;
  const datos = gl.getExtension('WEBGL_debug_renderer_info'), nombre = datos ? String(gl.getParameter(datos.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|software|basic render/i.test(nombre)) throw new Error('sin tarjeta gráfica');
}

const ROTULOS = 'すしほんえきカフェであいおにぎりラーメンとまれ北月火水木金土日';
const LETRAS = [['Dela Gothic One', '400', ROTULOS, '/letras/dela-400.woff2'], ['Shippori Mincho', '600', '猫言', '/letras/shippori-600.woff2'], ['Klee One', '600', '水犬本猫', '/letras/klee-600.woff2']] as const;
/** Las letras tienen que estar antes de pintar los rótulos. El hilo aparte no ve las de la página y las abre él. */
export const letrasListas = () => Promise.all(LETRAS.map(async ([nombre, peso, texto, url]) => {
  const fuentes = enHilo ? (self as unknown as { fonts: FontFaceSet }).fonts : document.fonts;
  if (enHilo) fuentes.add(new FontFace(nombre, `url(${url})`, { weight: peso }));
  await fuentes.load(`${peso} 64px "${nombre}"`, texto);
}));
