/** Las islas del camino. Cada una junta algo del Japón clásico con algo del de hoy. */
import * as THREE from 'three';
import { habitacion, type Gesto } from './habitacion';
import { cantoDe, pavimento } from './suelos';
import { pestanas } from './utiles';
import { cieloDelFuji, fuji } from './fuji';
import { abuela, sara, cuenco, parPalillos, peana, tia } from './figuras';
import { C, aro, bola, caja, casa, cerezo, cil, edificio, farol, fundir, gato, grupo, letra, luz, maquina, pagoda, persona, pino, puente, rotulo, semaforo, suelo, prado, taxi, tejado, torii, torno, torre, tubo, vagon, vivo, de, oscuro, shoji, vidrio } from './piezas';

export interface Isla { grupo: THREE.Group; /** Junta las piezas. Va aparte para repartir el trabajo entre dos cuadros. */ unir: () => void; animar: (t: number) => void; /** Reacción de un objeto de la isla cuando se le llama desde el HTML. */ gesto?: (g: Gesto) => void; /** Avisa de cuánto ha girado la isla, para lo que tiene que quedarse detrás. */ mirar?: (giro: number) => void }
/** Radio de cada isla en unidades del modelo. Lo usa la escena para ajustarla a su hueco en la página. */
export const RADIO = 4;

const cebra = (x: number, z: number, giro: number, n = 6) =>
  grupo(x, 0, z, giro, 1, caja(n * 0.42 + 0.2, 0.03, 1.5, C.asfalto, 0, 0.01, 0, 0.01), ...Array.from({ length: n }, (_, i) => caja(0.22, 0.02, 1.3, C.blanco, (i - (n - 1) / 2) * 0.42, 0.04, 0, 0.005)));
export const agua = (r: number, x: number, z: number) => grupo(x, 0, z, 0, 1, cil(r, r, 0.05, C.acera, 0, 0.01, 0, 40), cil(r * 0.92, r * 0.92, 0.04, '#38c6ff', 0, 0.04, 0, 40));
/** Base con suelo pintado, entera o solo por el lado moderno. */
const pisar = (id: string, roca: string, media = false) => [suelo(RADIO, media ? C.hierba : cantoDe(id), cantoDe(id), roca), pavimento(id, RADIO, media)];
const bici = (c: string) => {
  const rueda = (x: number) => [aro(0.25, 0.028, C.tinta, x, 0.28, 0), ...[0, 1, 2, 3].map((i) => cil(0.005, 0.005, 0.48, C.acera, 0, -0.24, 0, 6).rotateZ(i * 0.785)).map((r) => { r.position.set(x, 0.28, 0); return r; })], barra = (...p: [number, number, number][]) => tubo(p, 0.026, c);
  return grupo(0, 0, 0, 0, 1.15, ...rueda(-0.42), ...rueda(0.42), barra([-0.42, 0.28, 0], [-0.12, 0.3, 0], [0.22, 0.62, 0]), barra([-0.42, 0.28, 0], [-0.3, 0.44, 0], [-0.17, 0.6, 0]), barra([-0.12, 0.3, 0], [-0.15, 0.5, 0], [-0.19, 0.72, 0]), barra([-0.17, 0.6, 0], [0, 0.62, 0], [0.22, 0.64, 0]), barra([0.42, 0.28, 0], [0.32, 0.5, 0], [0.22, 0.78, 0]), tubo([[0.12, 0.84, 0.17], [0.23, 0.79, 0], [0.12, 0.84, -0.17]], 0.02, C.tinta), caja(0.24, 0.06, 0.13, C.tinta, -0.2, 0.71, 0, 0.03), caja(0.24, 0.17, 0.26, C.madera, 0.44, 0.62, 0, 0.03));
};
const armar = (piezas: THREE.Object3D[], animar: Isla['animar'] = () => {}, gesto?: Isla['gesto']): Isla => {
  const g = new THREE.Group();
  g.add(...piezas);
  const isla: Isla = { grupo: g, unir: () => { isla.grupo = fundir(g, true); }, animar, gesto };
  return isla;
};

function portada(): Isla {
  const michi = vivo(letra('道', 4.1, C.blanco, C.tinta));
  michi.position.set(0, 0.26, -0.35);
  const tren = vivo(new THREE.Group());
  const coches = [vagon(C.menta, 1), vagon(C.menta), vagon(C.menta), vagon(C.menta, -1)].map((v) => fundir(v));
  tren.add(...coches);
  const R = 3.72, alto = 0.62;
  const via = aro(R, 0.07, C.tinta, 0, alto, 0); via.rotation.x = Math.PI / 2;
  const via2 = aro(R + 0.34, 0.04, C.sol, 0, alto, 0); via2.rotation.x = Math.PI / 2;
  const pilares = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return cil(0.07, 0.1, alto, i % 2 ? C.blanco : C.acera, Math.cos(a) * R, 0, Math.sin(a) * R, 12); });
  const a = vivo(fundir(persona(C.menta, false))), b = vivo(fundir(persona(C.rosa, true, '#5a2b1f')));
  a.position.set(-0.75, 0, 2.2); a.rotation.y = 0.9;
  b.position.set(0.55, 0, 2.3); b.rotation.y = -0.9;
  return armar([
    suelo(RADIO + 0.35, C.hierba, C.acera, C.gunjo), via, via2, ...pilares, michi, tren, a, b,
    caja(4, 0.28, 1.5, C.tinta, 0, 0, -0.35, 0.1),
    grupo(-2.35, 0, -1.3, 0.25, 0.98, pagoda()), grupo(-2.55, 0, 0.85, 0.5, 0.62, casa(C.shu)), grupo(-1.75, 0, 1.75, 0, 0.75, cerezo()), grupo(-0.95, 0, -2.6, 0, 1, pino()), grupo(-2.9, 0, 2, 0, 0.55, pino()),
    grupo(-3.45, 0, -0.2, Math.PI / 2 - 0.05, 0.92, torii()),
    grupo(1.75, 0, -1.9, 0, 1, edificio(1.25, 4.3, 1.1, C.gunjo)), grupo(2.8, 0, -0.75, -0.2, 1, edificio(1, 3, 1, C.rosa, [C.sol, '#fff3c4', C.cielo])), grupo(0.55, 0, -2.75, 0, 1, edificio(1, 3.4, 0.9, C.menta)),
    grupo(2.55, 0, 0.85, -0.45, 1, edificio(1, 1.5, 0.9, C.blanco, [C.menta, C.sol])),
    grupo(2.28, 1.35, -1.25, 0, 1, rotulo('カフェ', C.sol, C.tinta, 1.7)), grupo(3.05, 1, -0.2, -0.2, 1, rotulo('すし', C.shu, C.blanco, 1.2)), grupo(2.32, 0.95, 1.36, -0.45, 1, rotulo('えき', C.gunjo, C.blanco, 0.36, false)),
    grupo(1.65, 0, 1.5, -0.3, 0.72, maquina()), grupo(1.2, 0, 1.55, -0.3, 0.72, maquina(C.gunjo)), grupo(1.85, 0, 2.5, 0.4, 0.7, semaforo()), cebra(0, 2.35, 0, 7),
  ], (t) => {
    coches.forEach((v, i) => { const g = t * 0.32 - i * 0.43; v.position.set(Math.cos(g) * (R + 0.17), alto + 0.05, -Math.sin(g) * (R + 0.17)); v.rotation.y = g + Math.PI / 2; });
    a.rotation.x = Math.max(0, Math.sin(t * 1.2)) * 0.28; b.position.y = Math.abs(Math.sin(t * 2.4)) * 0.09;
  });
}

function encuentros(): Isla {
  const a = vivo(fundir(persona(C.gunjo, false))), b = vivo(fundir(persona(C.rosa, true, '#5a2b1f')));
  a.position.set(-0.85, 0.36, 1.55); a.rotation.y = Math.PI / 2 - 0.4; a.scale.setScalar(1.35);
  b.position.set(0.85, 0.36, 1.55); b.rotation.y = -Math.PI / 2 + 0.4; b.scale.setScalar(1.35);
  return armar([
    suelo(RADIO, C.hierba, C.acera, C.shu), a, b, grupo(0, 0, -0.4, 0, 1.45, torii()), caja(4.6, 0.36, 2.2, C.blanco, 0, 0, 1.5), caja(4.6, 0.05, 0.22, C.sol, 0, 0.35, 2.35, 0.01),
    grupo(-2.7, 0, 0.1, 0, 1.25, cerezo()), grupo(-2.2, 0, -2, 0, 1.1, pino()), grupo(2.35, 0, -1.5, -0.15, 1, edificio(1.5, 3.2, 1.2, C.menta)), grupo(2.55, 0, 0.55, 0, 0.9, maquina(C.gunjo)),
    cil(0.06, 0.06, 1.7, C.tinta, 2.05, 0.36, 2), grupo(2.05, 1.6, 2, 0, 1, rotulo('であい', C.blanco, C.tinta, 0.6, false)),
  ], (t) => { const s = Math.sin(t * 1.1); a.rotation.x = Math.max(0, s) * 0.3; b.rotation.x = Math.max(0, -s) * 0.3; });
}

function compras(): Isla {
  const onigiri = vivo(new THREE.Group());
  const f = new THREE.Shape(); f.moveTo(-0.85, 0); f.quadraticCurveTo(-1.15, 0.05, -1, 0.45); f.lineTo(-0.3, 1.55); f.quadraticCurveTo(0, 1.95, 0.3, 1.55); f.lineTo(1, 0.45); f.quadraticCurveTo(1.15, 0.05, 0.85, 0);
  const arroz = caja(0.1, 0.1, 0.1, C.blanco); arroz.geometry = new THREE.ExtrudeGeometry(f, { depth: 0.55, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.14, bevelSegments: 5 }); arroz.position.set(0, 0.1, -0.27);
  onigiri.add(arroz, caja(0.75, 0.82, 0.9, C.tinta, 0, -0.03, 0, 0.05), bola(0.07, C.tinta, -0.25, 1.1, 0.42), bola(0.07, C.tinta, 0.25, 1.1, 0.42), bola(0.09, C.rosa, -0.48, 0.93, 0.38), bola(0.09, C.rosa, 0.48, 0.93, 0.38));
  onigiri.position.set(0, 2.55, -0.6);
  const banda = (y: number, c: string) => caja(4.05, 0.2, 2.45, c, 0, y, -0.6, 0.03);
  return armar([
    ...pisar('aparcamiento', C.sol), onigiri, grupo(-2.35, 0, 2.5, 0.75, 1, bici(C.menta)), ...[-2.4, 2.4].map((x) => caja(0.75, 0.13, 0.17, C.acera, x, 0, 2.05, 0.04)), caja(4, 2.2, 2.4, de('pared', C.blanco), 0, 0, -0.6), banda(1.72, C.menta), banda(1.94, C.sol), banda(2.16, C.shu),
    caja(3.4, 1.35, 0.06, vidrio('#eafcff'), 0, 0.16, 0.61, 0.02), caja(4.3, 0.1, 0.55, C.acera, 0, 0, 0.8, 0.02), ...[0, 1, 2].map((k) => caja(3.3, 0.03, 0.1, C.acera, 0, 0.35 + k * 0.33, 0.64, 0.005)), caja(4.12, 0.1, 2.5, oscuro(C.acera, 0.7), 0, 2.36, -0.6, 0.02), ...[-1.7, -0.6, 0.6, 1.7].map((x) => caja(0.08, 1.4, 0.1, C.tinta, x, 0.12, 0.62, 0.02)),
    ...[C.shu, C.sol, C.gunjo, C.rosa, C.menta, C.shu].map((c, i) => caja(0.3, 0.32 + (i % 3) * 0.14, 0.05, c, -1.42 + (i % 3) * 0.32 + (i > 2 ? 2.2 : 0), 0.2, 0.66, 0.03)),
    ...[-0.38, 0, 0.38].map((x) => caja(0.35, 0.55, 0.04, C.gunjo, x, 1.05, 0.7, 0.01)),
    // Por detrás: almacén, aire acondicionado y cajas del reparto
    grupo(0, 0, -1.8, Math.PI, 1, caja(0.95, 1.5, 0.06, C.gunjo, -0.9, 0.02, 0.01, 0.02), caja(0.4, 0.4, 0.05, vidrio('#fff3c4'), -0.9, 0.95, 0.04, 0.01), caja(0.06, 0.16, 0.06, C.sol, -0.55, 0.72, 0.05, 0.01), caja(1.25, 0.06, 0.45, C.shu, -0.9, 1.56, 0.2, 0.02),
      caja(1.3, 0.5, 0.05, vidrio('#eafcff'), 0.95, 0.98, 0.01, 0.01), ...[0.52, 0.95, 1.38].map((x) => caja(0.05, 0.5, 0.07, C.tinta, x, 0.98, 0.015, 0.005)), caja(0.72, 0.52, 0.3, C.blanco, 0.5, 0.06, 0.2, 0.04), aro(0.17, 0.02, C.tinta, 0.5, 0.32, 0.36), aro(0.09, 0.02, C.tinta, 0.5, 0.32, 0.36),
      caja(0.48, 0.34, 0.4, C.sol, 1.25, 0, 0.35, 0.03), caja(0.48, 0.34, 0.4, C.menta, 1.75, 0, 0.35, 0.03), caja(0.48, 0.34, 0.4, C.shu, 1.5, 0.35, 0.33, 0.03)),
    ...[-1, 1].map((l) => grupo(l * 2, 0, -0.8, (l * Math.PI) / 2, 1, caja(1.1, 0.9, 0.05, C.gunjo, 0, 0.45, 0, 0.02), caja(0.96, 0.76, 0.05, [C.rosa, C.menta][(l + 1) / 2], 0, 0.52, 0.012, 0.02), bola(0.2, C.blanco, 0, 0.9, 0.03))),
    grupo(-2.65, 0, 0.95, 0.35, 1, maquina()), grupo(2.65, 0, 0.95, -0.35, 1, maquina(C.gunjo)),
    cil(0.04, 0.04, 2.9, C.tinta, -1.9, 0, 2.1), grupo(-1.6, 0.9, 2.1, 0, 1, rotulo('おにぎり', C.rosa, C.blanco, 1.9)),
    grupo(0.55, 0, 2.2, 0.3, 1.25, persona(C.shu, false)), grupo(1.75, 0, 2.1, 0, 1, farol(0.8)).translateY(0.35), grupo(2.9, 0, -1.4, 0, 0.9, pino()),
  ], (t) => { onigiri.rotation.y = Math.sin(t * 0.9) * 0.35; onigiri.position.y = 2.55 + Math.abs(Math.sin(t * 1.8)) * 0.12; });
}

function cadaDia(): Isla {
  const min = vivo(caja(0.09, 0.75, 0.06, C.tinta, 0, 0, 0)), hora = vivo(caja(0.12, 0.5, 0.06, C.shu, 0, 0, 0));
  for (const m of [min, hora]) { m.geometry = m.geometry.clone(); m.geometry.translate(0, m === min ? 0.36 : 0.24, 0); m.position.set(0, 0, 0.24); }
  const esfera = cil(1.05, 1.05, 0.3, C.blanco); esfera.position.y = 0; esfera.rotation.x = Math.PI / 2;
  const marco = aro(1.05, 0.14, C.rosa);
  // El dorso del despertador: tapa de color, tornillos y la llave de darle cuerda
  const tapa = cil(0.98, 0.98, 0.06, C.menta, 0, 0, 0, 40), eje = cil(0.07, 0.07, 0.3, C.tinta, 0, 0, 0, 12); tapa.rotation.x = eje.rotation.x = -Math.PI / 2;
  const dorso = grupo(0, 0, -0.02, 0, 1, tapa, eje, aro(0.17, 0.06, C.sol, -0.17, 0, -0.3), aro(0.17, 0.06, C.sol, 0.17, 0, -0.3), ...[0, 1, 2, 3].map((i) => bola(0.06, C.tinta, Math.cos(i * 1.571 + 0.785) * 0.74, Math.sin(i * 1.571 + 0.785) * 0.74, -0.06)));
  const reloj = vivo(grupo(1.75, 1.95, 1, -0.25, 1, esfera, marco, dorso, min, hora, bola(0.3, C.sol, -0.7, 1.05, 0), bola(0.3, C.sol, 0.7, 1.05, 0),
    ...Array.from({ length: 12 }, (_, i) => bola(0.05, C.tinta, Math.sin((i * Math.PI) / 6) * 0.82, Math.cos((i * Math.PI) / 6) * 0.82, 0.15))));
  return armar([
    ...pisar('calendario', C.rosa, true), reloj, cil(0.09, 0.12, 1, C.tinta, 1.75, 0, 1),
    grupo(-1.1, 0, -0.6, 0.12, 1, caja(2.75, 0.12, 2.15, C.acera), caja(2.6, 1.3, 2, C.crema, 0, 0, 0, 0.03), caja(2.6, 1.2, 2, de('pared', C.menta), 0.12, 1.35, 0, 0.03), ...[-1.27, 0, 1.27].map((x) => caja(0.09, 1.3, 0.09, C.madera, x, 0, 0.99, 0.01)), ...[-1.15, 1.4].map((x) => caja(0.09, 1.2, 0.09, C.blanco, x, 1.35, 0.99, 0.01)), ...[-0.65, 0.5].flatMap((x) => [shoji(0.8, 0.8, x, 0.24, 1.01), caja(0.88, 0.68, 0.04, C.blanco, x + 0.1, 1.61, 1.005, 0.01), caja(0.8, 0.6, 0.05, vidrio(C.sol), x + 0.1, 1.65, 1.01, 0.01), caja(0.03, 0.6, 0.07, C.blanco, x + 0.1, 1.65, 1.015, 0.005)]),
      caja(2.7, 0.12, 0.6, C.blanco, 0.1, 1.28, 1.2), ...Array.from({ length: 11 }, (_, i) => cil(0.025, 0.025, 0.42, C.tinta, -1.15 + i * 0.25, 1.4, 1.46, 8)), caja(2.65, 0.05, 0.05, C.tinta, 0.1, 1.82, 1.46, 0.01), tejado(3.5, 2.9, 1.15, C.gunjo, 2.6, 0.5),
      // Por detrás y por los lados: puertas de papel, ventanas y tendedero
      grupo(0, 0, -1, Math.PI, 1, shoji(1.5, 0.95, -0.45, 0.12, 0.02), caja(0.6, 1, 0.05, C.madera, 0.85, 0.05, 0.01, 0.01), caja(1.75, 0.08, 0.4, C.madera, -0.45, 0, 0.2, 0.02), ...[-0.85, 0.35].map((x) => caja(0.78, 0.62, 0.05, vidrio('#fff3c4'), x, 1.65, 0.01, 0.01)), ...[-0.85, 0.35].flatMap((x) => [caja(0.04, 0.62, 0.07, C.blanco, x, 1.65, 0.015, 0.004), caja(0.92, 0.06, 0.14, C.blanco, x, 1.6, 0.04, 0.01)])),
      ...[-1, 1].map((l) => grupo(l > 0 ? 1.42 : -1.18, 0, 0, (l * Math.PI) / 2, 1, caja(0.8, 0.6, 0.05, vidrio('#fff3c4'), 0, 1.65, 0.01, 0.01), caja(0.04, 0.6, 0.07, C.blanco, 0, 1.65, 0.015, 0.004), caja(0.94, 0.06, 0.14, C.blanco, 0, 1.6, 0.04, 0.01))),
      ...[-1, 1].map((l) => grupo(l * 1.3, 0, 0.1, (l * Math.PI) / 2, 1, shoji(0.95, 0.8, 0, 0.2, 0.02)))),
    ...[C.rosa, C.sol, C.blanco].map((c, i) => caja(0.4, 0.5, 0.04, c, -1.9 + i * 0.55, 0.95, 1.85, 0.05)), tubo([[-2.5, 1.5, 1.85], [-1.4, 1.42, 1.85], [-0.2, 1.5, 1.85]], 0.02, C.tinta), cil(0.05, 0.05, 1.55, C.madera, -2.5, 0, 1.85), cil(0.05, 0.05, 1.55, C.madera, -0.2, 0, 1.85),
    grupo(2.2, 0, -1.6, 0, 1, edificio(1.3, 2.7, 1.2, C.gunjo)), grupo(-3.1, 0, 0.3, 0, 0.8, pino()), grupo(0.55, 0, 2.55, 0.2, 1.2, persona(C.shu, true)), grupo(2.95, 0, -0.2, 0, 0.7, cerezo()),
  ], (t) => { min.rotation.z = -t * 0.9; hora.rotation.z = -t * 0.075 + 1; reloj.rotation.z = Math.sin(t * 9) * 0.03 * Math.max(0, Math.sin(t * 0.8)); });
}

function ciudad(): Isla {
  const coche = vivo(fundir(taxi())), coche2 = vivo(fundir(taxi(C.rosa)));
  coche.userData.movil = coche2.userData.movil = true;
  // La chincheta marca el destino de la ruta pintada en el plano
  const chincheta = vivo(fundir(grupo(0, 0, 0, 0, 1, torno([[0, 0], [0.07, 0.16], [0.2, 0.44], [0.3, 0.66], [0.34, 0.86], [0.3, 1.04], [0.18, 1.17], [0, 1.22]], C.shu), aro(0.17, 0.05, C.blanco, 0, 0.84, 0.29), bola(0.15, C.blanco, 0, 0.84, 0.23)))); chincheta.userData.movil = true;
  return armar([
    ...pisar('plano', C.menta), coche, coche2, chincheta,
    grupo(-0.1, 0, -1.3, 0, 1.1, torre(4.6)), grupo(-2.3, 0, -0.9, 0.1, 1, edificio(1.4, 3.1, 1.3, C.gunjo)), grupo(1.75, 0, -1.6, 0, 1, edificio(1.3, 4, 1.2, C.rosa, [C.sol, '#fff3c4', C.cielo])), grupo(2.95, 0, -0.4, -0.2, 1, edificio(1, 2.3, 1, C.menta)),
    grupo(-1.72, 1, -0.12, 0.1, 1, rotulo('ほん', C.menta, C.tinta, 1.4)), grupo(1.45, 1.8, -0.9, 0, 1, rotulo('カフェ', C.sol, C.tinta, 1.7)), grupo(3.05, 0.7, 0.2, -0.2, 1, rotulo('すし', C.shu, C.blanco, 1.1)),
    grupo(-1.55, 0, 2.75, 0.3, 0.55, torii()), grupo(-2.65, 0, 2.3, 0, 0.45, pino()), grupo(1.35, 0, 2.35, 0, 0.85, semaforo()), grupo(-0.6, 0, 2.7, 0, 1, persona(C.sol, false)), grupo(2.1, 0, 2.6, 0, 1, persona(C.gunjo, true)),
  ], (t) => { const v = ((t * 0.55) % 5.4) - 2.7; coche.position.set(v, 0.03, 1.62); coche2.position.set(-(((t * 0.4 + 2) % 5.4) - 2.7), 0.03, 0.95); coche2.rotation.y = Math.PI; const f = (t % 2.4) / 2.4; chincheta.position.set(0.85, Math.abs(Math.sin(f * Math.PI * 2)) * 0.34 * (1 - f), 0.28); chincheta.rotation.y = Math.sin(t * 0.8) * 0.4; });
}

function gustos(): Isla {
  const cosas = vivo(new THREE.Group());
  const huevo = (x: number, z: number) => { const o = bola(0.42, C.blanco, x, 2.12, z); o.scale.y = 0.6; const y = bola(0.24, C.sol, x, 2.26, z + 0.04); y.scale.y = 0.6; return [o, y]; };
  const naruto = (x: number, z: number, g: number) => { const s = grupo(x, 2.2, z, g, 1, cil(0.42, 0.42, 0.13, C.blanco, 0, 0, 0, 14), tubo(Array.from({ length: 16 }, (_, i) => { const a = i * 0.62, r = 0.04 + i * 0.018; return [Math.cos(a) * r, 0.14, Math.sin(a) * r] as [number, number, number]; }), 0.045, C.rosa)); s.rotation.x = 0.35; return s; };
  const vapor = [0, 1, 2].map((i) => { const v = vivo(tubo([[0, 0, 0], [0.16, 0.4, 0], [-0.14, 0.8, 0], [0.1, 1.2, 0]], 0.07, new THREE.MeshBasicMaterial({ color: C.blanco, transparent: true, opacity: 0.65 }))); v.position.set(-0.8 + i * 0.7, 2.5, -0.5); return v; });
  const palillo = (z: number) => { const p = cil(0.07, 0.045, 3.6, C.shu, 1.2, 1.9, z, 12); p.rotation.z = -1.02; return p; };
  cosas.add(...vapor);
  return armar([
    ...pisar('cuadros', C.gunjo, true), cosas,
    torno([[0, 0.12], [0.85, 0.12], [0.9, 0.4], [1.6, 0.85], [2.1, 1.55], [2.25, 2.1], [2.1, 2.1], [1.95, 1.6]], C.shu), torno([[2.19, 1.78], [2.27, 2.02], [2.24, 2.1]], C.sol), cil(1.98, 1.98, 0.06, '#ffa53b', 0, 1.88, 0, 48),
    ...Array.from({ length: 9 }, (_, i) => aro(0.35 + (i % 3) * 0.24, 0.06, '#ffe27a', -0.55 + (i % 3) * 0.35, 1.97, 0.3 + Math.floor(i / 3) * 0.28 - 0.3).rotateX(Math.PI / 2)),
    ...huevo(-1.05, 0.55), ...huevo(-0.35, 1.05), naruto(0.65, 0.85, 0.3), naruto(1.15, 0.2, 1), ...[0, 1, 2].map((i) => { const n = caja(0.8, 1.05, 0.05, C.pino, -1.1 + i * 0.4, 1.8, -1.2 - i * 0.12); n.rotation.z = 0.12 * (1 - i); return n; }), palillo(-0.35), palillo(-0.05),
    grupo(-3, 0, 0.9, 0, 0.85, cerezo()), grupo(3, 0, 1.2, -0.2, 1, cil(0.16, 0.1, 1, C.tinta), bola(0.34, C.menta, 0, 1.2, 0), aro(0.34, 0.05, C.sol, 0, 1.15, 0).rotateX(Math.PI / 2)), grupo(-2.2, 0, 2.5, 0.4, 1, persona(C.menta, false)), grupo(2.1, 0, 2.6, -0.3, 1, persona(C.rosa, true)),
    grupo(-2.95, 0, -1.4, 0, 1, edificio(1, 2.7, 1, C.rosa, [C.sol, '#fff3c4'])), cil(0.07, 0.07, 2.4, C.tinta, 2.7, 0, -1.4), grupo(2.5, 2.4, -1.4, 0, 1, rotulo('ラーメン', C.sol, C.tinta, 0.72, false)),
  ], (t) => vapor.forEach((v, i) => { const f = (t * 0.35 + i / 3) % 1; v.position.y = 2.3 + f * 0.9; v.scale.setScalar(0.5 + Math.sin(f * Math.PI) * 0.6); v.rotation.y = t * 0.7 + i; }));
}

function conectar(): Isla {
  const tren = vivo(new THREE.Group());
  tren.add(...[-1.62, 0, 1.62].map((x, i) => { const v = fundir(vagon(C.gunjo, i - 1)); v.position.x = x; return v; }));
  const pez = [C.shu, C.sol, C.blanco].map((c) => { const b = bola(0.17, c); b.scale.set(1.7, 0.5, 0.8); return vivo(grupo(0, 0, 0, 0, 1, b, cil(0.02, 0.15, 0.24, c, -0.3, -0.1, 0, 4).rotateZ(-1.5))); });
  return armar([
    suelo(RADIO, C.hierba, C.acera, C.sol), tren, ...pez, agua(2.5, 0, 0.9), grupo(0, 0.05, 1.2, -0.25, 1.45, puente()),
    caja(7.1, 0.26, 0.95, C.blanco, 0, 2.05, -1.4), caja(7.1, 0.1, 1.05, C.menta, 0, 2.3, -1.4, 0.02), ...[-2.7, -0.9, 0.9, 2.7].map((x) => cil(0.17, 0.24, 2.05, C.acera, x, 0, -1.4)),
    grupo(-2.95, 0, 0.6, 0, 0.95, cerezo()), grupo(2.95, 0, 0.5, 0, 0.95, pino()), grupo(-1.9, 0, -2.6, 0, 1, edificio(1.2, 3.7, 1, C.rosa)), grupo(1.3, 0, -2.7, 0, 1, edificio(1.4, 4.3, 1, C.gunjo)),
    grupo(-0.35, 1.45, 1.3, 0.6, 1, persona(C.rosa, true)), grupo(0.45, 1.42, 1.1, -0.6, 1, persona(C.menta, false)), grupo(2.4, 0, 2.3, 0, 1, cil(0.2, 0.28, 0.5, C.acera), caja(0.42, 0.34, 0.42, luz('#ffe39a'), 0, 0.5, 0), tejado(0.85, 0.85, 0.35, C.acera, 0.88, 0.05, 0.08)),
  ], (t) => { tren.position.set(Math.sin(t * 0.35) * 0.9, 2.42, -1.4); pez.forEach((p, i) => { const a = t * 0.5 + i * 2.1, r = 1.9; p.position.set(Math.cos(a) * r, 0.11, 0.9 + Math.sin(a) * r); p.rotation.y = -a - Math.PI / 2; }); });
}

function natural(): Isla {
  const { cuerpo, pata } = gato();
  const brazo = vivo(new THREE.Group());
  pata.geometry.translate(-0.3, -0.75, -0.15); brazo.add(pata); brazo.position.set(0.3, 0.75, 0.15);
  const minino = vivo(fundir(cuerpo)); minino.add(brazo); minino.position.set(2.1, 0, 1.6); minino.scale.setScalar(1.25); minino.rotation.y = -0.2;
  const faroles = [-1.6, -0.75, 0.1, 0.95].map((x, i) => { const f = vivo(farol(0.95, i % 2 ? C.sol : C.shu)); f.position.set(x - 0.3, 1.95, 1.35); return f; });
  return armar([
    ...pisar('callejon', C.rosa), minino, ...faroles,
    grupo(-0.6, 0, -0.5, 0, 1, caja(3.7, 2.3, 2.3, C.madera, 0, 0, 0, 0.03), ...Array.from({ length: 9 }, (_, i) => caja(0.03, 0.62, 0.03, oscuro(C.madera, 0.6), -1.7 + i * 0.425, 0.05, 1.16, 0.005)), ...[-1.8, 1.8].map((x) => caja(0.16, 2.3, 0.16, oscuro(C.madera, 0.7), x, 0, 1.12, 0.02)), caja(3, 1.2, 0.06, luz('#ffd27a'), 0, 0.55, 1.16), ...Array.from({ length: 6 }, (_, i) => cil(0.05, 0.06, 0.2, [C.gunjo, C.shu, C.blanco, C.menta, C.rosa, C.sol][i], -1.2 + i * 0.48, 1.12, 1.22, 14)), caja(2.9, 0.04, 0.12, C.madera, 0, 1.08, 1.21, 0.01), caja(3.6, 0.16, 0.65, C.crema, 0, 0.75, 1.45), ...[-1.2, -0.4, 0.4, 1.2].map((x, i) => caja(0.72, 0.55, 0.04, i % 2 ? C.gunjo : C.blanco, x, 1.42, 1.24, 0.01)), tejado(4.7, 3.7, 1.1, C.gunjo, 2.35, 0.55), caja(2.6, 0.2, 0.24, C.tinta, 0, 3.4, 0),
      // Por detrás: la puerta de la cocina, una ventana encendida y los barriles
      grupo(0, 0, -1.15, Math.PI, 1, caja(0.8, 1.5, 0.06, oscuro(C.madera, 0.55), -1, 0.02, 0.01, 0.01), ...[-0.2, 0.2].map((x) => caja(0.38, 0.5, 0.04, x < 0 ? C.gunjo : C.shu, -1 + x, 1.1, 0.07, 0.01)), caja(1.4, 0.62, 0.05, luz('#ffd27a'), 0.6, 1.15, 0.01, 0.01), ...[-0.1, 0.25, 0.6, 0.95, 1.3].map((x) => caja(0.05, 0.62, 0.08, oscuro(C.madera, 0.6), x, 1.15, 0.015, 0.005)), caja(1.55, 0.07, 0.2, oscuro(C.madera, 0.6), 0.6, 1.08, 0.06, 0.01),
        ...[[0.3, 0], [0.92, 0], [0.61, 0.5]].map(([x, y]) => grupo(x, y, 0.34, 0, 1, cil(0.27, 0.27, 0.48, C.crema, 0, 0, 0, 20), cil(0.28, 0.28, 0.05, C.shu, 0, 0.08, 0, 20), cil(0.28, 0.28, 0.05, C.shu, 0, 0.35, 0, 20)))),
      ...[-1, 1].map((l) => grupo(l * 1.85, 0, 0, (l * Math.PI) / 2, 1, caja(0.9, 0.6, 0.05, luz('#ffd27a'), 0, 1.15, 0.01, 0.01), ...[-0.22, 0, 0.22].map((x) => caja(0.05, 0.6, 0.08, oscuro(C.madera, 0.6), x, 1.15, 0.015, 0.005))))),
    ...[-1.7, -0.8, 0.1].map((x) => grupo(x, 0, 1.75, 0, 1, cil(0.24, 0.24, 0.1, C.shu, 0, 0.45, 0), cil(0.05, 0.05, 0.45, C.tinta))), grupo(-0.8, 0.12, 2, Math.PI, 1.1, persona(C.menta, true)), grupo(-1.75, 0.12, 2, Math.PI - 0.5, 1.1, persona(C.sol, true, '#5a2b1f')),
    grupo(2.45, 0, -1.3, 0, 1, edificio(1.3, 3.6, 1.2, C.noche)), grupo(1.75, 1.6, -0.55, 0, 1, rotulo('すし', C.rosa, C.blanco, 1.6)), grupo(3, 1.1, -0.6, 0, 1, rotulo('カフェ', C.menta, C.tinta, 1.9)), grupo(-3.1, 0, 0.9, 0.3, 0.95, maquina(C.gunjo)), grupo(-3, 0, -1.2, 0, 1, pino()),
  ], (t) => { brazo.rotation.x = Math.sin(t * 3) * 0.35 - 0.1; faroles.forEach((f, i) => { f.rotation.z = Math.sin(t * 1.3 + i) * 0.09; }); });
}

function elPaso(): Isla {
  const ALTO = 2.9, R = 3.4, FONDO = -0.65, cielo = cieloDelFuji(R, ALTO), detras = vivo(grupo(0, 0, FONDO, 0, 1, ...cielo.piezas));
  const peregrino = vivo(fundir(persona(C.menta, true)));
  peregrino.position.set(0.3, 0.02, 3.35); peregrino.rotation.y = Math.PI - 0.35;
  const isla = armar([
    suelo(RADIO, C.hierba, C.hierba, C.shu), detras, peregrino, grupo(0, 0, FONDO, 0, 1, fuji(R, ALTO)), ...Array.from({ length: 9 }, (_, i) => caja(0.92 - i * 0.045, 0.06 * (i + 1), 0.16, C.acera, 0, 0, 2.75 - i * 0.125, 0.015)),
    caja(0.8, 0.03, 0.9, C.acera, 0, 0, 3.35, 0.01),
    grupo(0, 0, 2.92, 0, 0.56, torii()), grupo(0, 0.46, 1.85, 0, 0.32, torii()), grupo(-2.55, 0, 1.75, 0, 0.8, cerezo()), grupo(2.85, 0, 1.5, 0, 0.75, pino()), grupo(-1.55, 0, 2.85, 0, 0.5, pino()), grupo(1.95, 0, 2.6, -0.2, 0.5, casa(C.shu)),
    ...[-0.92, 0.92].map((x) => grupo(x, 0.36, 3.2, 0, 0.6, farol(0.8, C.sol))), grupo(3.35, 0, 0.35, 0, 1, edificio(0.7, 1.35, 0.7, C.menta)), grupo(-3.35, 0, 0.35, 0, 1, edificio(0.7, 1.7, 0.7, C.rosa, [C.sol, '#fff3c4'])),
  ], (t) => { cielo.animar(t); peregrino.position.y = 0.02 + Math.abs(Math.sin(t * 2.6)) * 0.08; });
  // El sol y las nubes son cielo: la isla gira y ellos se quedan detrás del monte
  isla.mirar = (giro) => { detras.rotation.y = -giro; };
  return isla;
}

const inicio = (): Isla => { const h = habitacion(RADIO); return armar(h.piezas, h.animar, h.gesto); };

/** Figuras sueltas para los ejemplos. Solo se usan como fotografía. */
const figuras: Record<string, () => Isla> = {
  tia: () => armar([peana(C.sol, 2.2), grupo(0, 0, 0, 0.15, 1, tia().grupo)]),
  abuela: () => armar([peana(C.menta, 2.2), grupo(0, 0, 0, -0.15, 1, abuela().grupo)]),
  puente: () => armar([peana(C.hierba, 3.7), prado(3.7), agua(2.6, 0, 0), grupo(0, 0.05, 0, -0.3, 1.75, puente()), grupo(-2.6, 0, -1.5, 0, 1, cerezo()), grupo(2.7, 0, 1.3, 0, 0.8, pino())]),
  palillos: () => armar([peana(C.rosa, 3.7), ...cuenco(), ...parPalillos()]),
  sara: () => armar([peana(C.rosa, 2.2), grupo(0, 0, 0, 0.1, 1, sara().grupo)]),
  'yo-kana': () => armar([caja(8, 0.4, 2, C.sol, 0, -0.42, 0, 0.18), ...['わ', 'た', 'し'].map((c, i) => { const l = letra(c, 2.75, C.blanco, C.gunjo); l.position.x = (i - 1) * 2.6; return l; })]),
  'yo-lectura': () => armar([caja(5.4, 0.4, 2, C.sol, 0, -0.42, 0, 0.18), (() => { const l = letra('私', 4, C.blanco, C.gunjo); return l; })(), ...['わ', 'た', 'し'].map((c, i) => { const l = letra(c, 1.05, C.sol, C.tinta); l.position.set((i - 1) * 1.25, 4.15, 0); return l; })]),
  ...Object.fromEntries(Object.entries(pestanas).map(([id, crear]) => [`tab-${id}`, () => armar(...crear())])),
  perdido: () => {
    const { cuerpo, pata } = gato();
    return armar([suelo(RADIO, C.hierba, C.acera, C.gunjo), caja(4, 0.03, 1.5, C.asfalto, -1.3, 0.01, 1, 0.01), ...Array.from({ length: 5 }, (_, i) => caja(0.42, 0.02, 0.08, C.sol, -2.95 + i * 0.75, 0.04, 1, 0.005)),
      caja(0.14, 0.95, 0.14, C.tinta, 0.95, 0, 0.35), caja(0.14, 0.95, 0.14, C.tinta, 0.95, 0, 1.65), ...[0, 1, 2, 3, 4].map((i) => caja(0.13, 0.32, 0.34, i % 2 ? C.blanco : C.shu, 1.03, 0.6, 0.32 + i * 0.34, 0.02)), bola(0.12, luz(C.sol), 0.95, 1.12, 0.35), bola(0.12, luz(C.sol), 0.95, 1.12, 1.65),
      grupo(-0.35, 0, 1.1, 1.3, 1.5, persona(C.rosa, true, '#5a2b1f')), grupo(2.2, 0, 0.6, 0.65, 1.25, cuerpo, pata), grupo(-2.1, 0, -1.2, 0.3, 1.15, torii()), grupo(-3, 0, -0.4, 0, 0.9, pino()), grupo(2.7, 0, -1.5, 0, 1.1, cerezo()), grupo(0.6, 0, -1.7, 0, 1, edificio(1.4, 2.9, 1.2, C.gunjo))]);
  },
  'yo-kanji': () => armar([caja(5.8, 0.4, 2, C.sol, 0, -0.42, 0, 0.18), letra('私', 5, C.blanco, C.gunjo)]),
};

export const constructores: Record<string, () => Isla> = {
  ...figuras,
  portada, encuentros, compras, 'cada-dia': cadaDia, 'la-ciudad': ciudad, gustos, conectar, 'hablar-natural': natural, 'el-paso': elPaso, inicio,
};
