/**
 * El 3D en su propio hilo. Construir una isla o compilar un material tarda, pero la página no se entera:
 * bajar, tocar y leer siguen igual de fluidos. Cada cuadro vuelve como una imagen ya pintada.
 */
import type { Aviso, Cual, Cuadro, Inicial, Medidas, Motor, Suceso } from './motor';
import { crearMotor } from './motores';

/** `vez` cuenta las pantallas: lo que llega tarde de la anterior se descarta. */
export type Orden = { t: 'crear'; cual: Cual; forzar: boolean } | { t: 'empezar'; vez: number; inicial: Inicial } | { t: 'medir'; m: Medidas } | { t: 'pintar'; c: Cuadro } | { t: 'suceso'; s: Suceso };
export type Respuesta = { t: 'listo' } | { t: 'roto'; por: string } | { t: 'aviso'; vez: number; a: Aviso } | { t: 'pintado'; vez: number; imagen?: ImageBitmap; sitio: number; alzada: number };
const hilo = self as unknown as { postMessage: (m: Respuesta, t?: Transferable[]) => void; onmessage: (e: MessageEvent<Orden>) => void };
const lienzo = new OffscreenCanvas(1, 1);
let motor: Motor | undefined, alzada = 0, vez = 0;

/** Sin tarjeta gráfica de verdad, el 3D iría a trompicones: mejor las imágenes. */
function comprobar(forzar: boolean) {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2');
  if (!gl) throw new Error('sin WebGL');
  const datos = gl.getExtension('WEBGL_debug_renderer_info'), nombre = datos ? String(gl.getParameter(datos.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (!forzar && /swiftshader|llvmpipe|software|basic render/i.test(nombre)) throw new Error('sin tarjeta gráfica');
}

hilo.onmessage = async ({ data }) => {
  try {
    if (data.t === 'crear') {
      comprobar(data.forzar);
      motor = await crearMotor(data.cual, lienzo as unknown as HTMLCanvasElement, (a) => hilo.postMessage({ t: 'aviso', vez, a }));
      hilo.postMessage({ t: 'listo' });
    } else if (data.t === 'empezar') { vez = data.vez; motor!.empezar(data.inicial); }
    else if (data.t === 'medir') { alzada = data.m.alzada; motor!.medir(data.m); }
    else if (data.t === 'suceso') motor!.suceso(data.s);
    else if (motor!.pintar(data.c)) {
      const imagen = lienzo.transferToImageBitmap();
      hilo.postMessage({ t: 'pintado', vez, imagen, sitio: data.c.sitio, alzada }, [imagen]);
    } else hilo.postMessage({ t: 'pintado', vez, sitio: data.c.sitio, alzada });
  } catch (e) { hilo.postMessage({ t: 'roto', por: String(e) }); }
};
