/** Dibujos en volumen de las tarjetas de las lecciones y adornos del camino. Solo los usa scripts/dibujos.mjs: a la web llegan como imágenes. */
import * as THREE from 'three';
import { pintarUna } from './foto';
import { GLIFOS_DIBUJO } from './glifos-dibujo';
import { C, aro, bola, caja, cil, gato, grupo, letra, luz, oscuro, torii, torno, tubo } from './piezas';

type O = THREE.Object3D;
// El verde de la hierba y el de los pinos llevan su propia textura; estos son lisos
const VERDE = '#52cd90', HOJA = '#158c6b';
const girar = <T extends O>(o: T, x = 0, y = 0, z = 0): T => { o.rotation.set(x, y, z); return o; };
const estirar = <T extends O>(o: T, x = 1, y = 1, z = 1): T => { o.scale.set(x, y, z); return o; };
const juntos = (...h: O[]) => grupo(0, 0, 0, 0, 1, ...h);
/** Placa redonda detrás de los signos, para que todos pesen parecido. */
const signo = (c: string, cara: string, canto: string) => girar(letra(c, 2.6, cara, canto, GLIFOS_DIBUJO[c]), 0, -0.32, 0);
const ojos = (sep: number, y: number, z: number, r = 0.07) => [-1, 1].flatMap((l) => [bola(r, C.tinta, l * sep, y, z), bola(r * 0.35, luz('#ffffff'), l * sep + r * 0.3, y + r * 0.35, z + r * 0.8)]);
const estrella = (r: number, x: number, y: number, z: number) => {
  const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, d = i % 2 ? r * 0.52 : r; if (i) f.lineTo(Math.cos(a) * d, Math.sin(a) * d); else f.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: r * 0.3, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: r * 0.14, bevelSegments: 4 }), (bola(0.1, C.sol) as THREE.Mesh).material); m.position.set(x, y, z); return m;
};
const luna = () => {
  const f = new THREE.Shape(); f.absarc(0, 0, 1.15, 0.75, 5.53, false); f.absarc(0.62, 0, 0.92, 4.9, 1.38, true);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.16, bevelSegments: 6, curveSegments: 40 }), (bola(0.1, C.sol) as THREE.Mesh).material);
  return juntos(girar(m, 0, -0.3, 0.3), estrella(0.34, 0.75, 0.55, 0.1), estrella(0.22, 1.15, -0.3, 0.2));
};
const campana = () => juntos(cil(1.25, 1.35, 0.24, C.madera), torno([[0, 1.28], [0.3, 1.26], [0.68, 1.08], [0.94, 0.72], [1.04, 0.32], [1.06, 0.26], [0.98, 0.24], [0, 0.24]], C.sol), cil(0.1, 0.1, 0.24, C.tinta, 0, 1.24, 0), bola(0.2, C.shu, 0, 1.52, 0));
const regalo = () => juntos(caja(1.8, 1.25, 1.8, C.rosa, 0, 0, 0, 0.12), caja(1.98, 0.42, 1.98, C.shu, 0, 1.2, 0, 0.1), caja(0.36, 1.68, 2.02, C.sol, 0, 0, 0, 0.04), caja(2.02, 1.68, 0.36, C.sol, 0, 0, 0, 0.04), ...[-1, 1].map((l) => { const a = estirar(aro(0.36, 0.13, C.sol, l * 0.38, 1.94, 0), 1.1, 0.75, 1); a.rotation.z = l * 0.45; return a; }), bola(0.17, C.sol, 0, 1.78, 0));
const libro = (tapa: string) => juntos(caja(1.75, 0.09, 2.3, tapa, 0, 0, 0, 0.04), caja(1.62, 0.36, 2.14, C.crema, 0.03, 0.09, 0, 0.04), caja(1.75, 0.09, 2.3, tapa, 0, 0.45, 0, 0.04), caja(0.16, 0.54, 2.3, tapa, -0.84, 0, 0, 0.07));
const estudio = () => {
  const lapiz = juntos(cil(0.17, 0.17, 1.7, C.sol, 0, 0.42, 0, 6), cil(0.17, 0.03, 0.4, C.crema, 0, 0.02, 0, 12), cil(0.07, 0.01, 0.15, C.tinta, 0, 0, 0, 10), cil(0.18, 0.18, 0.18, C.acera, 0, 2.1, 0), cil(0.17, 0.17, 0.26, C.rosa, 0, 2.26, 0)); lapiz.position.set(0.72, 1.04, 0.72); lapiz.rotation.set(-0.42, 0, 0.42);
  return juntos(libro(C.gunjo), grupo(0.08, 0.54, 0, 0.3, 0.92, libro(C.menta)), lapiz);
};
const globo = () => juntos(cil(0.75, 0.85, 0.2, C.madera), cil(0.1, 0.1, 0.4, C.sol, 0, 0.18, 0), girar(aro(1.24, 0.07, C.sol, 0, 1.68, 0, Math.PI * 1.15), 0, 0, -Math.PI / 2 - 0.2),
  ...(() => { const g = grupo(0, 1.68, 0, -0.5, 1, bola(1.08, '#38a8ff')); for (const [lat, lon, r, a] of [[0.55, 0.2, 0.5, 1.4], [0.05, 0.75, 0.36, 1], [-0.45, 0.55, 0.3, 1.3], [0.45, 1.35, 0.42, 0.9], [-0.35, 1.7, 0.26, 1], [0.95, 0.9, 0.24, 1.6], [-0.1, -0.55, 0.42, 1.1]]) { const m = bola(r, VERDE), n = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)); m.position.copy(n.clone().multiplyScalar(1.02)); m.lookAt(n.clone().multiplyScalar(4)); m.scale.set(a, 1, 0.24); g.add(m); } return [g]; })());
const maleta = () => juntos(caja(1.9, 2, 0.85, C.menta, 0, 0.2, 0, 0.24), ...[-0.55, 0, 0.55].map((x) => caja(0.13, 1.7, 0.92, oscuro(C.menta, 0.75), x, 0.35, 0, 0.05)), ...[-0.65, 0.65].flatMap((x) => [-0.25, 0.25].map((z) => girar(cil(0.15, 0.15, 0.14, C.tinta, x, 0.05, z), 0, 0, Math.PI / 2))), tubo([[-0.42, 2.1, 0], [-0.42, 2.75, 0], [0, 2.82, 0], [0.42, 2.75, 0], [0.42, 2.1, 0]], 0.09, C.tinta), estirar(bola(0.3, C.shu, -0.32, 1.45, 0.45), 1, 1, 0.2), caja(0.7, 0.42, 0.06, C.sol, 0.38, 0.65, 0.45, 0.03));
const te = () => juntos(cil(1.35, 1.2, 0.16, C.madera), torno([[0, 0.18], [0.45, 0.18], [0.5, 0.3], [0.82, 0.62], [0.95, 1.1], [0.97, 1.42], [0.87, 1.42], [0.84, 1.15], [0, 1.15]], C.gunjo), cil(0.87, 0.86, 0.05, '#8ecb4a', 0, 1.18, 0), ...[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return estirar(bola(0.13, C.blanco, Math.sin(a) * 0.92, 0.95, Math.cos(a) * 0.92), 1, 1, 1); }), ...[-0.3, 0.12, 0.5].map((x, i) => tubo([[x, 1.6, 0], [x + 0.14, 1.85, 0], [x - 0.1, 2.1, 0], [x + 0.06, 2.4 - (i % 2) * 0.12, 0]], 0.07, C.blanco)));
const maletin = () => juntos(caja(2.5, 1.65, 0.75, C.madera, 0, 0, 0, 0.18), caja(2.56, 0.75, 0.81, oscuro(C.madera, 0.72), 0, 0.95, 0, 0.16), ...[-0.65, 0.65].map((x) => caja(0.26, 0.42, 0.1, C.sol, x, 0.76, 0.42, 0.05)), tubo([[-0.5, 1.65, 0], [-0.46, 2.05, 0], [0, 2.14, 0], [0.46, 2.05, 0], [0.5, 1.65, 0]], 0.11, C.tinta));
const abierto = () => juntos(...[-1, 1].flatMap((l) => [girar(caja(1.62, 0.1, 2.2, C.shu, l * 0.8, 0.16, 0, 0.04), 0, 0, l * 0.2), girar(caja(1.5, 0.24, 2.04, C.crema, l * 0.75, 0.24, 0, 0.05), 0, 0, l * 0.2), ...[-0.6, -0.3, 0, 0.3, 0.6].map((z) => girar(caja(1.05 - Math.abs(z) * 0.3, 0.02, 0.08, C.gunjo, l * 0.76, 0.49, z, 0.01), 0, 0, l * 0.2))]), girar(caja(0.16, 0.03, 1.1, C.sol, 0.02, 0.38, 0.9, 0.01), 0.2, 0, 0));
const telefono = () => juntos(caja(1.4, 2.7, 0.24, C.tinta, 0, 0, 0, 0.12), caja(1.2, 2.35, 0.05, luz('#fff0f6'), 0, 0.18, 0.12, 0.02), caja(0.82, 0.4, 0.08, C.rosa, -0.12, 1.85, 0.14, 0.03), caja(0.82, 0.4, 0.08, C.menta, 0.12, 1.3, 0.14, 0.03), caja(0.6, 0.4, 0.08, C.rosa, -0.23, 0.75, 0.14, 0.03), bola(0.32, C.shu, 0.72, 2.68, 0.14));
const tortuga = () => juntos(estirar(bola(1.05, HOJA, 0, 0.55, 0), 1.1, 0.82, 1), ...[[0, 1.32, 0.3], [0.62, 1.05, 0.42], [-0.62, 1.05, 0.42], [0.35, 1.2, -0.42], [-0.35, 1.2, -0.42], [0, 0.95, 0.85]].map(([x, y, z]) => estirar(bola(0.26, C.sol, x, y, z), 1, 0.45, 1)), estirar(torno([[0, 0.3], [1.22, 0.36], [1.26, 0.5], [1.16, 0.62], [0, 0.66]], oscuro(HOJA, 0.75)), 1, 1, 0.92),
  bola(0.5, VERDE, 0, 0.95, 1.4), ...ojos(0.2, 1.05, 1.84, 0.085), tubo([[-0.16, 0.8, 1.85], [0, 0.73, 1.89], [0.16, 0.8, 1.85]], 0.03, C.tinta), ...[-0.85, 0.85].flatMap((x) => [0.62, -0.62].map((z) => estirar(bola(0.34, VERDE, x, 0.26, z), 1, 0.85, 1.1))));
const lupa = () => { const g = juntos(aro(0.95, 0.17, C.shu, 0, 0, 0), girar(cil(0.84, 0.84, 0.06, '#c8f1ff', 0, -0.03, 0), Math.PI / 2, 0, 0), cil(0.2, 0.15, 1.35, C.tinta, 0, -2.42, 0), cil(0.13, 0.13, 0.3, C.sol, 0, -1.2, 0)), a = letra('あ', 1.05, C.gunjo, C.tinta, GLIFOS_DIBUJO['あ']); a.position.set(0, -0.52, 0.12); a.scale.z = 0.5; g.add(a); g.rotation.z = 0.5; a.rotation.z = -0.5; a.position.x = -0.25; return g; };
const rana = () => juntos(estirar(bola(1, VERDE, 0, 0.8, 0), 1.15, 0.82, 1), estirar(bola(0.72, C.crema, 0, 0.62, 0.42), 1, 0.8, 0.9), ...[-1, 1].flatMap((l) => [bola(0.36, VERDE, l * 0.5, 1.6, 0.25), bola(0.26, C.blanco, l * 0.5, 1.64, 0.42), bola(0.14, C.tinta, l * 0.5, 1.65, 0.62), bola(0.13, C.rosa, l * 0.82, 1.05, 0.68), estirar(bola(0.42, VERDE, l * 0.98, 0.32, 0.25), 0.9, 0.75, 1.3), ...[-1, 0, 1].map((d) => bola(0.12, VERDE, l * 0.95 + d * 0.17, 0.12, 0.85))]), tubo([[-0.5, 1.12, 0.88], [-0.2, 0.98, 1.0], [0.2, 0.98, 1.0], [0.5, 1.12, 0.88]], 0.045, C.tinta));
const huevos = () => juntos(torno([[0, 0.05], [0.7, 0.05], [0.78, 0.16], [1.32, 0.6], [1.5, 1], [1.4, 1.02], [1.2, 0.72], [0, 0.6]], C.gunjo), ...[[-0.55, 1.15, 0.25, C.crema], [0.55, 1.15, 0.25, '#ffd9b0'], [0, 1.2, -0.45, C.blanco]].map(([x, y, z, c], i) => girar(estirar(bola(0.55, c as string, x as number, y as number, z as number), 1, 1.3, 1), 0, 0, [0.2, -0.2, 0][i])));

/** El torii de la meta en dos fotos con el mismo encuadre: la puerta y, aparte, la cuerda con sus papeles, que en la web se mece. */
const toriiSolo = (cuerda: boolean) => { const t = torii(); t.children.forEach((h, i) => { h.visible = (i > 10 && i < 21) === cuerda; }); return t; };

export const DIBUJOS: Record<string, { hacer: () => O; giro?: number; alza?: number }> = {
  ...Object.fromEntries(([['あ', 'a', C.rosa], ['か', 'ka', C.menta], ['わ', 'wa', C.sol], ['さ', 'sa', C.gunjo], ['た', 'ta', C.shu], ['な', 'na', C.rosa], ['は', 'ha', C.menta], ['ま', 'ma', C.menta], ['や', 'ya', C.sol], ['ら', 'ra', C.gunjo], ['日', 'sol', C.shu], ['？', 'pregunta', C.rosa]] as const).map(([c, id, tono]) => [`letra-${id}`, { hacer: () => signo(c, tono, C.tinta), giro: 0, alza: 0.12 }])),
  luna: { hacer: luna, giro: 0, alza: 0.05 }, campana: { hacer: campana }, regalo: { hacer: regalo }, estudio: { hacer: estudio }, globo: { hacer: globo }, maleta: { hacer: maleta }, te: { hacer: te }, maletin: { hacer: maletin }, gato: { hacer: () => juntos(gato().cuerpo), giro: 0.2, alza: 0.15 },
  libro: { hacer: abierto, giro: 0.35, alza: 0.9 }, telefono: { hacer: telefono, giro: -0.4 }, tortuga: { hacer: tortuga, giro: 0.6 }, lupa: { hacer: lupa, giro: -0.25, alza: 0.1 }, rana: { hacer: rana, giro: 0.3 }, huevos: { hacer: huevos, alza: 0.55 }, torii: { hacer: () => torii(), giro: 0.35, alza: 0.15 }, meta: { hacer: () => toriiSolo(false), giro: 0, alza: 0.1 }, 'meta-cuerda': { hacer: () => toriiSolo(true), giro: 0, alza: 0.1 },
};
/** Encuadra solo: mide la pieza y la centra. */
export const dibujar = (cual: string, lado = 480) => pintarUna(lado, (escena, camara) => {
  const { hacer, giro = -0.5, alza = 0.34 } = DIBUJOS[cual], g = grupo(0, 0, 0, giro, 1, hacer()); escena.add(g); g.updateMatrixWorld(true);
  const dir = new THREE.Vector3(0, Math.sin(alza), Math.cos(alza)), caja3 = new THREE.Box3();
  g.traverse((o) => { if (o instanceof THREE.Mesh) caja3.expandByObject(o, true); });
  const e = caja3.getBoundingSphere(new THREE.Sphere()), s = caja3.getSize(new THREE.Vector3()), radio = Math.max(s.x, s.y + s.z * Math.sin(alza)) / 2;
  camara.position.copy(e.center).addScaledVector(dir, (radio * 1.12) / Math.tan(THREE.MathUtils.degToRad(10)) + s.z / 2); camara.lookAt(e.center);
});
