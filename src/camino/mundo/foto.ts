/** Foto suelta de un objeto en 3D, para los dibujos de las tarjetas. */
import * as THREE from 'three';
import { crearRender, montarLuces } from './escena';

/** Pinta un objeto una vez, con las luces de siempre, y lo devuelve como imagen. */
export function pintarUna(lado: number, preparar: (escena: THREE.Scene, camara: THREE.PerspectiveCamera) => void): string {
  const lienzo = document.createElement('canvas'), render = crearRender(lienzo, { preserveDrawingBuffer: true }), escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(20, 1, 0.1, 90);
  render.setSize(lado, lado, false);
  const luces = montarLuces(escena, render);
  preparar(escena, camara); luces.seguir(0); luces.hora(0); render.render(escena, camara);
  const url = lienzo.toDataURL('image/webp', 0.92);
  render.dispose(); render.forceContextLoss();
  return url;
}
