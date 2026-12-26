/** Personajes articulados de las viñetas. Las fotos y el 3D usan los mismos. */
import * as THREE from 'three';
import { C, aro, bola, brazo, caja, cascos, cil, fundir, grupo, kimono, manga, mochila, ojo, pantalones, rostro, sudadera, torno, tubo } from './piezas';

export interface Personaje {
  grupo: THREE.Group;
  /** Gira por la cintura, para la reverencia. */
  cintura: THREE.Object3D;
  cabeza: THREE.Object3D;
  boca: THREE.Object3D;
  ojos: THREE.Object3D;
  baston?: THREE.Object3D;
}

export const peana = (c: string, r = 2) => torno([[0, 0], [r * 0.95, 0], [r, -0.08], [r, -0.32], [r * 0.94, -0.42], [0, -0.42]], c);

const CINTURA = 0.32, CUELLO = 0.74;
/** Las piezas se dan en coordenadas de pie y se cuelgan de su articulación. */
export function articular(escala: number, piernas: THREE.Object3D[], torso: THREE.Object3D[], cabeza: THREE.Object3D[], baston?: THREE.Object3D[]): Personaje {
  const bajar = (y: number, piezas: THREE.Object3D[]) => { const g = fundir(grupo(0, 0, 0, 0, 1, ...piezas)); g.position.y = -y; return g; };
  const ojos = new THREE.Group(); ojos.position.set(0, 0.93, 0); ojos.add(...ojo(-0.066), ...ojo(0.066));
  const boca = bola(0.025, '#9c2f45', 0, 0.85, 0.155); boca.scale.set(1, 0.35, 0.5);
  const cara = new THREE.Group(); cara.position.y = -CUELLO; cara.add(ojos, boca);
  const cuello = new THREE.Group(); cuello.position.y = CUELLO - CINTURA; cuello.add(bajar(CUELLO, cabeza), cara);
  const cintura = new THREE.Group(); cintura.position.y = CINTURA; cintura.add(bajar(CINTURA, torso), cuello);
  const palo = baston && fundir(grupo(0, 0, 0, 0, 1, ...baston));
  const g = grupo(0, 0, 0, 0, escala, cintura, ...(piernas.length ? [fundir(grupo(0, 0, 0, 0, 1, ...piernas))] : []), ...(palo ? [palo] : []));
  return { grupo: g, cintura, cabeza: cuello, boca, ojos, baston: palo };
}

const joven = (ropa: string, pelo: string, ...extra: THREE.Object3D[]) =>
  articular(3.7, pantalones(), [...sudadera(ropa), ...mochila(), brazo(ropa, 1), brazo(ropa, -1)], [...rostro(pelo), ...cascos(), ...extra]);
export const tia = () => joven(C.rosa, '#5a2b1f', ...[-1, 1].map((l) => bola(0.022, C.sol, l * 0.17, 0.865, 0.02)));
export const sara = () => joven(C.gunjo, '#a8512d');
/** Sara en casa, sin mochila y con las manos sobre la mesa. */
export const enCasa = () => articular(3.7, [], [...sudadera(C.gunjo), brazo(C.gunjo, 1, [0.1, 0.47, 0.24]), brazo(C.gunjo, -1, [0.12, 0.47, 0.23])], [...rostro('#a8512d'), ...cascos()]);
export const abuela = () => articular(3.5, [], [...kimono(C.gunjo), brazo(C.gunjo, 1, [0.3, 0.56, 0.12], 0.055), manga(C.gunjo, -1, [0.09, 0.47, 0.19])],
  [...rostro('#e9e6f7', true), bola(0.1, '#e9e6f7', 0, 1.18, -0.06), aro(0.075, 0.02, C.shu, 0, 1.115, -0.05).rotateX(Math.PI / 2), tubo([[-0.19, 1.13, -0.04], [0, 1.18, -0.05], [0.19, 1.23, -0.06]], 0.009, C.sol), bola(0.022, C.shu, 0.2, 1.235, -0.06), ...[-0.068, 0.068].map((x) => aro(0.05, 0.009, C.tinta, x, 0.93, 0.176)), caja(0.036, 0.009, 0.009, C.tinta, 0, 0.93, 0.18, 0.003)],
  [cil(0.017, 0.013, 0.56, C.madera, 0.3, 0, 0.13), tubo([[0.3, 0.55, 0.13], [0.3, 0.6, 0.13], [0.3, 0.6, 0.19]], 0.018, C.madera)]);

/** Cuenco de arroz sin los palillos. */
export const cuenco = () => [torno([[0, 0.12], [0.85, 0.12], [0.9, 0.4], [1.6, 0.8], [2, 1.4], [2.1, 1.75], [1.97, 1.75], [1.8, 1.4]], C.gunjo),
  ...Array.from({ length: 26 }, (_, i) => bola(0.42, C.blanco, Math.cos(i * 2.4) * Math.sqrt(i) * 0.31, 1.65 + (0.55 - i * 0.022), Math.sin(i * 2.4) * Math.sqrt(i) * 0.31))];
/** Apoyados en el borde: clavarlos en el arroz es de mal gusto, porque recuerda a un funeral. */
export const parPalillos = () => [1.15, 1.45].map((z) => { const p = cil(0.1, 0.06, 5.4, C.shu, 0, -0.75, z, 14); p.rotation.set(0, 0.12, -Math.PI / 2 + 0.03); return p; });
