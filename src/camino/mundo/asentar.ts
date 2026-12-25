/**
 * Sombra difusa donde cada pieza toca el suelo. Se calcula una sola vez por isla: una foto desde abajo
 * guarda lo cerca que está cada cosa, se desenfoca y se pega sobre el suelo.
 */
import * as THREE from 'three';
import { sembrar } from './hierba';

const LADO = 384;
const cerca = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { float v = 1.0 - gl_FragCoord.z; gl_FragColor = vec4(v * v); }' });
const borroso = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main() { float s = 0.0, p = 0.0; for (int i = -7; i <= 7; i++) { float w = exp(-float(i * i) / 22.0); s += texture2D(t, u + d * float(i)).r * w; p += w; } gl_FragColor = vec4(s / p); }' });
const hoja = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), borroso);
hoja.frustumCulled = false;

export async function asentar(render: THREE.WebGLRenderer, isla: THREE.Group, radio: number) {
  await sembrar(render, isla);
  const escena = new THREE.Scene(), camara = new THREE.OrthographicCamera(-radio, radio, radio, -radio, 0.005, 1.05), ocultos: THREE.Object3D[] = [];
  camara.up.set(0, 0, 1); camara.position.y = 0.09; camara.lookAt(0, 1, 0); camara.updateMatrixWorld();
  isla.traverse((o) => { if (o.visible && (o instanceof THREE.Sprite || o instanceof THREE.InstancedMesh || o.userData.movil)) { o.visible = false; ocultos.push(o); } });
  escena.add(isla); escena.overrideMaterial = cerca;
  const a = new THREE.WebGLRenderTarget(LADO, LADO), b = new THREE.WebGLRenderTarget(LADO, LADO, { depthBuffer: false }), antes = render.getRenderTarget(), sombras = render.shadowMap.enabled;
  const color = render.getClearColor(new THREE.Color()), alfa = render.getClearAlpha();
  render.setClearColor(0, 0); render.shadowMap.enabled = false;
  render.setRenderTarget(a); render.clear(); render.render(escena, camara);
  escena.remove(isla); escena.overrideMaterial = null; escena.add(hoja);
  for (const paso of [1.5, 1]) for (const [de, hacia, x, y] of [[a, b, 1, 0], [b, a, 0, 1]] as const) { borroso.uniforms.t.value = de.texture; borroso.uniforms.d.value.set((x * paso) / LADO, (y * paso) / LADO); render.setRenderTarget(hacia); render.render(escena, camara); }
  escena.remove(hoja);
  render.setRenderTarget(antes); render.setClearColor(color, alfa); render.shadowMap.enabled = sombras;
  b.dispose();
  for (const o of ocultos) o.visible = true;
  const geo = new THREE.CircleGeometry(radio * 0.96, 72).rotateX(-Math.PI / 2), p = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i), 0.5, p.getZ(i)).project(camara); uv.setXY(i, v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); }
  const mancha = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { t: { value: a.texture } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 u; void main() { gl_FragColor = vec4(0.035, 0.022, 0.13, min(0.62, texture2D(t, u).r * 0.95)); }' }));
  mancha.position.y = 0.052;
  isla.add(mancha);
}
