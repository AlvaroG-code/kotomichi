/**
 * Pinta las islas en 3D detrás del HTML. Un solo lienzo acompaña la página:
 * cada isla se coloca en el hueco [data-isla] que le toca, así que los textos,
 * los enlaces y el orden de lectura siguen siendo HTML normal.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { adornosDe, type Adorno } from './adornos';
import { RADIO, constructores, type Isla } from './islas';
import { asentar } from './asentar';
import { CONTEXTO, enHilo, letrasListas, ligero, lona } from './equipo';
import type { Gesto } from './habitacion';
import { cargarFuji, fujiListo } from './fuji';
import { viento } from './hierba';
import { ALCANCE, encajar, enfocar, nitidez, REBAJAS, vigilar, type Crear, type Medidas, type Motor } from './motor';
import { C, encenderHalos, redonda } from './piezas';

const DISTANCIA = 40, CAMPO = 28, ANCHO_ISLA = 0.84, SUELO = 0.66, INCLINACION = 0.38;

/** Giro inicial de las islas que tienen una cara mejor. */
export const GIRO: Record<string, number> = { portada: 0, perdido: -0.85, inicio: -0.52 };

/** Píxeles por unidad del modelo. La portada lleva una isla algo mayor. */
const escalaDe = (id: string, ancho: number) => (ancho * ANCHO_ISLA) / ((id === 'portada' ? RADIO + 0.35 : RADIO) * 2);

export function montarLuces(escena: THREE.Scene, render: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: 256 }).texture;
  pmrem.dispose();
  const cielo = new THREE.HemisphereLight('#ffffff', '#8f7cff', 1);
  const sol = new THREE.DirectionalLight('#fff4dc', 2.6);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(2048);
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 3.5;
  const s = sol.shadow.camera;
  s.left = ligero ? -10 : -20; s.right = ligero ? 10 : 20; s.top = 14; s.bottom = -14; s.near = 1; s.far = 60;
  // Contraluz suave: separa las piezas del fondo
  const contra = new THREE.DirectionalLight('#ffd9f0', 0.9);
  escena.add(cielo, sol, sol.target, contra, contra.target);
  const dia = new THREE.Color('#fff4dc'), noche = new THREE.Color('#8ea2ff');
  return {
    seguir(y: number) { sol.position.set(-9, y + 16, 18); sol.target.position.set(0, y, 0); contra.position.set(12, y + 9, -14); contra.target.position.set(0, y, 0); },
    /** 0 es pleno día y 1 noche cerrada. */
    hora(n: number) {
      sol.intensity = 3.1 - n * 1.5; sol.color.lerpColors(dia, noche, n);
      cielo.intensity = 0.55 - n * 0.15; escena.environmentIntensity = 0.56 - n * 0.2;
      encenderHalos(n);
    },
  };
}

export function crearRender(canvas: HTMLCanvasElement, extra: THREE.WebGLRendererParameters = {}) {
  const r = new THREE.WebGLRenderer({ canvas, ...CONTEXTO, ...extra });
  // Preguntar si cada programa ha compilado bien detiene la página: solo mientras se desarrolla
  r.debug.checkShaderErrors = import.meta.env.DEV;
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}

/** Curva de la noche según lo que se ha bajado: día, atardecer, noche y amanecer en el paso. */
const nocheEn = (v: number) => THREE.MathUtils.smoothstep(v, 0.3, 0.6) * (1 - THREE.MathUtils.smoothstep(v, 0.86, 0.98));

interface Hueco { id: string; i: number; girar: boolean; x: number; y: number; ancho: number; raiz: THREE.Group; isla?: Isla; giro: number; meta: number; vuelta: number; /** Segundos que lleva dando vueltas. */ rueda: number; encima: boolean; nace: number; /** Ya estaba hecha al entrar. */ yo: boolean; pide?: Gesto }
type Suelto = Adorno & { /** El adorno original, que es la llave de lo ya construido. */ de: Adorno; raiz: THREE.Group; base: THREE.Vector3; medio: number; talla?: number; nace?: number; pieza?: ReturnType<Adorno['crear']> };

/** Las demás pantallas, por orden de uso: se preparan cuando la actual ya está completa. */
const PANTALLAS: { islas: string[]; zonas: string[] }[] = [
  { islas: ['encuentros', 'compras'], zonas: ['dia', 'rosa'] }, { islas: ['inicio'], zonas: ['inicio'] },
  ...['kana', 'vocabulario', 'kanji', 'clasificacion', 'perfil'].map((id) => ({ islas: [`tab-${id}`], zonas: [id] })),
  { islas: ['cada-dia', 'la-ciudad', 'gustos', 'conectar', 'hablar-natural', 'el-paso'], zonas: ['azul', 'noche', 'alba'] },
];
/** Con qué giro está hecha la fotografía de cada isla (scripts/fotos.mjs). */
const giroDeFoto = (id: string) => GIRO[id] ?? (id.startsWith('tab-') ? -0.25 : 0.1);
/** Las islas del camino dan la vuelta entera en estos segundos: despacio de frente, más deprisa por detrás. */
const VUELTA = 26;
const rodar = (s: number) => { const a = (s / VUELTA) * Math.PI * 2; return a - 0.5 * Math.sin(a); };
/** Al volver a una pantalla, sus objetos empiezan como al principio. */
const DE_CERO: Record<string, Gesto> = { 'tab-kana': 'hira', inicio: 'pendiente' };
/** Postura normal de una isla: un poco inclinada hacia quien mira. */
const RECTA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), INCLINACION), NADA = new THREE.Quaternion();
const radioDe = (id: string) => (id === 'portada' ? RADIO + 0.35 : RADIO);

/**
 * El mundo entero. Sobrevive al cambiar de página: las islas y los adornos ya hechos se guardan,
 * así que al volver a entrar en una pantalla están puestos desde el primer cuadro.
 */
export const crearMundo: Crear = async (canvas, avisar) => {
  const letras = letrasListas(), render = crearRender(canvas), escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(CAMPO, 1, 1, 90);
  const luces = montarLuces(escena, render);
  let fuera = false;
  const hechas = new Map<string, Isla>(), puestos = new Map<Adorno, ReturnType<Adorno['crear']>>(), fallidas = new Set<string>();

  const piedras = new THREE.InstancedMesh(redonda(1, 0.32, 0.42, ligero ? 2 : 3, 0.14), new THREE.MeshStandardMaterial({ roughness: 0.35 }), 500);
  piedras.castShadow = true;
  piedras.frustumCulled = false;
  piedras.setColorAt(0, new THREE.Color());
  escena.add(piedras);
  let losas: { p: THREE.Vector3; a: number; n: number }[] = [];

  let huecos: Hueco[] = [], adornos: Suelto[] = [], zonas: string[] = [], forzar = false;
  let ancho = 0, alto = 0, k = 0, largo = 0, tope = 9, medidas: Medidas | undefined;
  let tiempo = 0, sombra = 0, espera = 0, estrenado = false, aguanta = 0;

  /** Cambia de pantalla sin tirar nada de lo construido. */
  const empezar: Motor['empezar'] = (inicial) => {
    for (const { raiz } of [...huecos, ...adornos]) { raiz.clear(); escena.remove(raiz); }
    zonas = inicial.zonas; forzar = inicial.forzar; estrenado = false; aguanta = 0; medidas = undefined; losas = []; sombra = 0;
    huecos = inicial.piezas.map(({ id, girar, gesto }, i) => {
      const raiz = new THREE.Group(), isla = hechas.get(id);
      raiz.quaternion.copy(RECTA);
      escena.add(raiz);
      if (isla) { raiz.add(isla.grupo); const g = gesto ?? DE_CERO[id]; if (g) isla.gesto?.(g); }
      return { id, i, girar, x: 0, y: 0, ancho: 0, raiz, isla, giro: 0, meta: 0, rueda: 0, vuelta: GIRO[id] ?? (i % 2 ? 0.22 : -0.22), encima: false, nace: -1, yo: !!isla };
    });
    adornos = adornosDe(zonas, huecos.some((h) => h.id === 'portada')).map((a) => {
      const raiz = new THREE.Group(), pieza = puestos.get(a);
      if (pieza) raiz.add(pieza.grupo);
      escena.add(raiz);
      return { ...a, de: a, raiz, base: new THREE.Vector3(), medio: a.alto ?? 0.6, pieza };
    });
  };

  const medir: Motor['medir'] = (m) => {
    medidas = m;
    encajar(render, camara, m, Math.min(tope, nitidez(m.puntos)));
    ({ ancho, alto, largo } = m);
    k = (2 * DISTANCIA * Math.tan(THREE.MathUtils.degToRad(CAMPO / 2))) / alto;
    for (const h of huecos) {
      const r = m.piezas[h.i];
      h.ancho = r.w;
      h.x = (r.x + r.w / 2 - ancho / 2) * k;
      h.y = -(r.y + r.h * SUELO) * k;
      h.raiz.position.set(h.x, h.y, 0);
      h.raiz.scale.setScalar(escalaDe(h.id, r.w) * k);
    }
    const altos = new Map(zonas.map((z, i) => [z, m.zonas[i]]));
    for (const a of adornos) {
      const { y: arriba, h: mide } = altos.get(a.zona)!, lejania = (DISTANCIA - a.z) / DISTANCIA, sinCorte = arriba + mide * a.y, y = m.corte && sinCorte > m.corte.y ? sinCorte + m.corte.h : sinCorte;
      // En ventanas estrechas los adornos encogen para no tapar las islas
      const talla = a.tam * Math.min(1, Math.max(0.55, ancho / 1440));
      a.base.set(a.x * (ancho / 2) * k * lejania, -y * k, a.z);
      a.raiz.scale.setScalar((a.talla = talla * k * lejania));
    }
    trazarCamino();
  };

  /** Losas entre isla e isla, en forma de S, como la línea discontinua de una carretera. */
  function trazarCamino() {
    losas = [];
    const color = new THREE.Color();
    const paradas = huecos.filter((h) => h.id !== 'portada');
    const portada = huecos.find((h) => h.id === 'portada');
    (portada ? [portada, ...paradas] : paradas).forEach((a, i, todas) => {
      const b = todas[i + 1];
      // En pantallas estrechas el primer tramo pisaría el título
      if (!b || (a.id === 'portada' && (ancho < 832 || medidas?.corte))) return;
      const ra = (a.ancho * k) / 2, rb = (b.ancho * k) / 2, y0 = a.y - ra * 0.35, y1 = b.y + rb * (b.id === 'el-paso' ? 1.4 : 0.7), ym = a.id === 'portada' ? y1 + (y0 - y1) * 0.2 : (y0 + y1) / 2 - (y0 - y1) * 0.08, dx = b.x - a.x;
      const curva = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x, y0, -1.5), new THREE.Vector3(a.x + dx * 0.05, ym + (y0 - ym) * 0.4, -1), new THREE.Vector3(a.x + dx * 0.24, ym, -0.4),
        new THREE.Vector3(a.x + dx * 0.76, ym, -0.4), new THREE.Vector3(b.x - dx * 0.05, ym - (ym - y1) * 0.5, -1), new THREE.Vector3(b.x, y1 - rb * 0.3, -2.5),
      ], false, 'centripetal');
      const pasos = Math.max(4, Math.round(curva.getLength() / (34 * k)));
      for (let j = 0; j <= pasos && losas.length < 500; j++) {
        const u = j / pasos, t = curva.getTangentAt(u);
        piedras.setColorAt(losas.length, color.set(i === (portada ? 1 : 0) ? C.sol : C.blanco));
        losas.push({ p: curva.getPointAt(u), a: Math.atan2(t.y, t.x), n: losas.length });
      }
    });
    piedras.count = losas.length;
    piedras.visible = losas.length > 0;
    if (piedras.instanceColor) piedras.instanceColor.needsUpdate = true;
  }

  const deFoto = new THREE.Vector3(), deAqui = new THREE.Vector3();
  const puntero = { x: 0, y: 0 }, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 0, 1), uno = new THREE.Vector3(), talla = new THREE.Vector3();
  const respiro = () => new Promise<void>((sigue) => { setTimeout(sigue, enHilo ? 2 : 30); });
  // Las sombras no necesitan ir a la misma velocidad que la imagen
  render.shadowMap.autoUpdate = false;

  /** Dibuja la pieza una vez, sola y delante de la cámara: así ya está subida a la tarjeta gráfica cuando se vea. */
  const porCalentar: [THREE.Object3D, () => void][] = [];
  const calentar = () => { for (const [pieza, sigue] of porCalentar.splice(0)) { subir(pieza); sigue(); } };
  const subir = (pieza: THREE.Object3D) => {
    const padre = pieza.parent, vistos = escena.children.filter((o) => o.visible && !(o as THREE.Light).isLight), ojo = camara.clone(), g = new THREE.Group();
    for (const o of vistos) o.visible = false;
    ojo.clearViewOffset(); ojo.aspect = 1; ojo.updateProjectionMatrix(); ojo.position.set(0, 0, DISTANCIA); ojo.lookAt(0, 0, 0);
    g.add(pieza); escena.add(g);
    render.shadowMap.needsUpdate = true; sombra = 0;
    render.render(escena, ojo);
    g.remove(pieza); escena.remove(g); padre?.add(pieza);
    for (const o of vistos) o.visible = true;
  };

  /** Una sola cosa cada vez, y por pasos: construir, juntar, sentar en el suelo y subir a la tarjeta gráfica. */
  let preparando = false;
  const foco = new THREE.PointLight('#fff', 0);
  /** Usar un programa que aún se está compilando detiene todo hasta que acaba. */
  const listos = async () => {
    const faltan = () => (render.info.programs as unknown as { isReady(): boolean }[]).some((p) => !p.isReady());
    while (!fuera && faltan()) await new Promise((sigue) => { setTimeout(sigue, 10); });
  };
  /** Compila los materiales de uno en uno. Todos a la vez ocuparían la tarjeta gráfica 100 ms, y la página se pararía con ella. */
  const compilar = async (grupo: THREE.Object3D, conFoco: boolean) => {
    const mallas = new Map<string, THREE.Object3D>();
    grupo.traverse((o) => { const m = (o as THREE.Mesh).material; if (m) mallas.set(`${[m].flat().map((x) => x.id)} ${o.type} ${!!(o as THREE.Mesh).geometry.attributes.color} ${o.receiveShadow}`, o); });
    for (const o of mallas.values()) {
      if (fuera) return;
      const van = render.info.programs!.length, hijos = o.children;
      o.children = [];
      if (conFoco) escena.add(foco);
      render.compile(o, camara, escena);
      foco.removeFromParent();
      o.children = hijos;
      if (render.info.programs!.length > van) await new Promise((sigue) => { setTimeout(sigue, 4); });
    }
    await listos();
  };
  const preparar = async (hacer: () => Promise<THREE.Object3D>, listo: () => void, conFoco: boolean) => {
    preparando = true;
    try {
      const grupo = await hacer();
      // Los materiales se compilan según las luces que haya: la casa de Inicio lleva una lámpara, y sus nubes tienen que contar con ella
      await compilar(grupo, conFoco);
      if (conFoco && !grupo.getObjectByProperty('isPointLight', true)) grupo.add(foco);
      if (!fuera) await render.compileAsync(grupo, camara, escena);
      if (!fuera) await new Promise<void>((sigue) => { porCalentar.push([grupo, sigue]); });
      foco.removeFromParent();
    } catch (e) { console.warn('Una pieza del 3D no se ha podido preparar:', e); }
    preparando = false; espera = 2;
    if (!fuera) listo();
  };
  const montarIsla = async (id: string) => {
    const isla = constructores[id]();
    if (DE_CERO[id]) isla.gesto?.(DE_CERO[id]);
    await respiro(); isla.unir();
    // Mientras se calcula la sombra del suelo, los materiales ya se van compilando
    await respiro(); await Promise.all([asentar(render, isla.grupo, radioDe(id)), compilar(isla.grupo, id === 'inicio')]);
    isla.animar(tiempo);
    hechas.set(id, isla);
    return isla.grupo;
  };
  const ponerIsla = (id: string) => {
    const h = huecos.find((x) => x.id === id), isla = hechas.get(id);
    if (!isla) { fallidas.add(id); return; }
    avisar({ t: 'hecha', id });
    if (!h || h.isla) return;
    h.isla = isla; h.nace = tiempo; h.raiz.add(isla.grupo); sombra = 0;
    if (h.pide) isla.gesto?.(h.pide);
    if (estrenado) avisar({ t: 'lista', i: h.i });
  };
  const montarAdorno = (a: Adorno) => {
    const pieza = a.crear();
    pieza.grupo.traverse((o) => { o.castShadow = o.receiveShadow = false; });
    puestos.set(a, pieza);
    return pieza.grupo;
  };
  const ponerAdorno = (a: Adorno) => {
    const s = adornos.find((x) => x.de === a && !x.pieza);
    if (s) { s.pieza = puestos.get(a); s.raiz.add(s.pieza!.grupo); s.nace = tiempo; }
  };
  /** Los adornos son pequeños: se preparan varios de una vez, y con la isla que se está viendo. */
  const hacer = (islas: string[], sueltos: Adorno[]) => void preparar(async () => {
    const lote = new THREE.Group(), t0 = performance.now();
    for (const id of islas) lote.add(await montarIsla(id));
    for (const a of sueltos) { if (performance.now() - t0 > 12 && !enHilo) await respiro(); lote.add(montarAdorno(a)); }
    return lote;
  }, () => { islas.forEach(ponerIsla); sueltos.forEach((a) => { if (puestos.has(a)) ponerAdorno(a); }); }, islas[0] === 'inicio' || sueltos[0]?.zona === 'inicio');
  const falta = (id: string) => {
    if (hechas.has(id) || fallidas.has(id)) return false;
    // El relieve del Fuji se descarga aparte; si falla, se queda la fotografía
    if (id === 'el-paso' && !fujiListo()) { cargarFuji().catch(() => fallidas.add(id)); return false; }
    return true;
  };

  /** Cae dentro de la pantalla, sin margen. */
  const dentro = (v: number, y: number, medio: number) => Math.abs(v - y) < alto * k * 0.5 + medio;
  const seVe = (h: Hueco, y: number) => Math.abs(h.y - y) < alto * k * ALCANCE + h.ancho * k * 0.7;
  // En pantallas estrechas el texto ocupa todo el ancho: arriba no flota nada
  const asoma = (a: Suelto, y: number) => !(ancho < 832 && a.zona !== 'alba' && a.zona !== 'noche' && a.y < 0.3) && Math.abs(a.base.y - y) < alto * k * (ALCANCE + 0.12) * ((DISTANCIA - a.z) / DISTANCIA) + a.raiz.scale.x * a.medio;

  /** Elige lo siguiente que hay que construir: primero lo que se ve, después lo más cercano y al final las otras pantallas. */
  function construir(y: number, quieto: boolean, reposo: boolean) {
    if (preparando || --espera > 0 || !(quieto || enHilo)) return;
    const cerca = <T>(lista: [number, T][], n: number) => lista.sort((a, b) => a[0] - b[0]).slice(0, n).map(([, x]) => x);
    const islas = huecos.filter((h) => !h.isla && falta(h.id)), sueltos = adornos.filter((a) => !a.pieza && !puestos.has(a.de));
    // Para el primer cuadro, todo lo que se ve va junto
    if (!estrenado) {
      const I = islas.filter((h) => dentro(h.y, y, h.ancho * k * 0.4)), A = sueltos.filter((a) => asoma(a, y) && dentro(a.base.y, y, 0));
      if (I.length + A.length) { hacer(I.map((h) => h.id), A.map((a) => a.de)); return; }
    }
    const isla = cerca(islas.map((h) => [Math.abs(h.y - y), h]), 1)[0], juntos = cerca(sueltos.map((a) => [Math.abs(a.base.y - y), a]), 6);
    if (isla && (seVe(isla, y) || !juntos.length || (!asoma(juntos[0], y) && Math.abs(isla.y - y) < Math.abs(juntos[0].base.y - y)))) { hacer([isla.id], []); return; }
    if (juntos.length) { hacer([], juntos.map((a) => a.de)); return; }
    if (!reposo) return;
    for (const p of PANTALLAS) {
      const id = p.islas.find(falta);
      if (id) { hacer([id], []); return; }
      const mas = adornosDe(p.zonas, false).filter((x) => !puestos.has(x)).slice(0, 6);
      if (mas.length) { hacer([], mas); return; }
    }
  }

  const vigila = vigilar(() => forzar, [...REBAJAS.map((n) => () => { tope = n; medir(medidas!); }), () => { render.shadowMap.enabled = false; escena.traverse((o) => { if (o instanceof THREE.Mesh) for (const m of [o.material].flat()) m.needsUpdate = true; }); }], avisar);

  const pintar: Motor['pintar'] = (c) => {
    if (!medidas) return false;
    const { paso, arriba, quieto } = c;
    if (paso < 250) viento.value = tiempo += paso / 1000;
    puntero.x = c.raton.x / c.ventana.w - 0.5; puntero.y = c.raton.y / c.ventana.h - 0.5;
    enfocar(camara, medidas, c);
    const y = -(arriba + alto / 2) * k;
    camara.position.set(puntero.x * 2.2, y - puntero.y * 1.2, DISTANCIA);
    camara.lookAt(0, y, 0);
    luces.seguir(y);
    const recorrido = largo > alto ? arriba / (largo - alto) : 0;
    luces.hora(c.hora ?? nocheEn(recorrido));

    // La primera vez se espera a que esté todo lo que se ve, y entra de una vez
    if (!estrenado) {
      aguanta += paso;
      if (aguanta < 6000 && (huecos.some((h) => !h.isla && !fallidas.has(h.id) && dentro(h.y, y, h.ancho * k * 0.4)) || adornos.some((a) => !a.pieza && asoma(a, y) && dentro(a.base.y, y, 0)))) { calentar(); construir(y, quieto, false); return false; }
      estrenado = true; sombra = 0;
      for (const h of huecos) if (h.isla) { h.nace = h.yo ? tiempo - 9 : tiempo; avisar({ t: 'lista', i: h.i }); }
      for (const a of adornos) a.nace = tiempo - 9;
    }

    for (const h of huecos) {
      h.raiz.visible = !!h.isla && seVe(h, y);
      if (!h.raiz.visible) continue;
      // Empieza igual que su fotografía, y poco a poco coge su giro y su vaivén
      const suave = THREE.MathUtils.smoothstep(tiempo - h.nace, 0.4, 3.2);
      h.giro += (h.meta - h.giro) * 0.09;
      const foto = giroDeFoto(h.id);
      if (h.girar) h.isla!.grupo.rotation.y = THREE.MathUtils.lerp(foto, h.vuelta, suave) + h.giro + Math.sin(tiempo * 0.35 + h.y) * (h.id === 'inicio' ? 0.045 : 0.13) * suave + (h.encima ? puntero.x * 0.9 : 0);
      else {
        // Las del camino ruedan solas, cada una hacia un lado
        if (paso < 250) h.rueda += (paso / 1000) * suave;
        h.isla!.grupo.rotation.y = foto + rodar(h.rueda) * (h.i % 2 ? -1 : 1);
      }
      h.isla!.mirar?.(h.isla!.grupo.rotation.y - foto);
      // La fotografía está hecha de frente: se compensa que aquí la cámara la mire desde un lado
      if (suave < 1) h.raiz.quaternion.setFromUnitVectors(deFoto.set(0, (SUELO - 0.5) * h.ancho * k, DISTANCIA).normalize(), deAqui.set(camara.position.x - h.x, camara.position.y - h.y, DISTANCIA).normalize()).slerp(NADA, suave).multiply(RECTA);
      else h.raiz.quaternion.copy(RECTA);
      const s = h.raiz.scale.x, meta = escalaDe(h.id, h.ancho) * k * (h.encima && !h.girar ? 1.06 : 1);
      h.raiz.scale.setScalar(s + (meta - s) * 0.12);
      h.raiz.position.y = h.y + Math.sin(tiempo * 0.8 + h.x) * 5 * k * suave;
      h.isla!.animar(tiempo);
    }
    for (const a of adornos) {
      a.raiz.visible = !!a.pieza && asoma(a, y);
      if (!a.raiz.visible) continue;
      a.raiz.position.copy(a.base);
      // Si alguien baja más deprisa de lo que se construye, crecen en vez de aparecer de golpe
      a.raiz.scale.setScalar(a.talla! * Math.max(0.001, THREE.MathUtils.smoothstep(tiempo - (a.nace ?? -9), 0, 0.7)));
      a.pieza!.animar?.(tiempo, a.raiz);
    }
    for (const l of losas) {
      q.setFromAxisAngle(eje, l.a);
      m4.compose(uno.copy(l.p).setY(l.p.y + Math.sin(tiempo * 1.6 - l.n * 0.35) * 2.5 * k), q, talla.set(20 * k, 24 * k, 24 * k));
      piedras.setMatrixAt(l.n, m4);
    }
    piedras.instanceMatrix.needsUpdate = true;
    // Van antes de pintar: al calentar una pieza se usa el mismo lienzo
    calentar();
    construir(y, quieto, c.reposo);
    if (--sombra < 0) { render.shadowMap.needsUpdate = true; sombra = ligero && c.debido < 20 ? 2 : 1; }
    render.render(escena, camara);

    // Si no va fluido, primero baja la nitidez, después quita sombras y al final deja las imágenes
    vigila(paso, c.debido, !preparando && espera <= 0);
    return true;
  };

  render.compile(piedras, camara, escena);
  await letras;
  canvas.addEventListener('webglcontextlost', () => { if (!fuera) avisar({ t: 'fallo' }); });
  return {
    empezar, medir, pintar,
    dormir() { render.setSize(1, 1, false); },
    suceso(s) {
      const h = huecos[s.i];
      if (!h) return;
      if (s.t === 'encima') h.encima = s.si;
      else if (s.t === 'girar') h.meta += s.d;
      else if (s.t === 'gesto') { h.pide = s.g; h.isla?.gesto?.(s.g); }
    },
    quitar() { fuera = true; render.dispose(); },
  };
};

/** Foto de una isla con fondo transparente. La usa scripts/imagenes.mjs para la versión sin 3D. */
export async function fotografiar(id: string, lado: number, noche: number, giro = 0, gesto?: Gesto): Promise<string> {
  await letrasListas();
  const canvas = lona(1);
  const render = crearRender(canvas, { preserveDrawingBuffer: true });
  render.setSize(lado, lado, false);
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(CAMPO, 1, 1, 90);
  const luces = montarLuces(escena, render);
  const k = (2 * DISTANCIA * Math.tan(THREE.MathUtils.degToRad(CAMPO / 2))) / lado;
  if (id === 'el-paso') await cargarFuji();
  viento.value = 1.2;
  const isla = constructores[id]();
  isla.unir();
  if (gesto) isla.gesto?.(gesto);
  isla.animar(1.2);
  if (!/^yo-/.test(id)) await asentar(render, isla.grupo, id === 'portada' ? RADIO + 0.35 : /tia|abuela|sara/.test(id) ? 2.2 : /puente|palillos/.test(id) ? 3.7 : RADIO);
  isla.grupo.rotation.y = GIRO[id] ?? giro;
  isla.mirar?.(isla.grupo.rotation.y - giroDeFoto(id));
  const raiz = new THREE.Group();
  raiz.rotation.x = INCLINACION;
  raiz.scale.setScalar(escalaDe(id, lado) * k);
  raiz.position.y = (0.5 - SUELO) * lado * k;
  raiz.add(isla.grupo);
  escena.add(raiz);
  camara.position.z = DISTANCIA;
  luces.seguir(0); luces.hora(noche);
  render.render(escena, camara);
  const url = canvas.toDataURL('image/webp', 0.9);
  const info = render.info.render;
  console.info(`${id}: ${info.calls} llamadas, ${info.triangles} triángulos`);
  render.dispose(); render.forceContextLoss();
  return url;
}
