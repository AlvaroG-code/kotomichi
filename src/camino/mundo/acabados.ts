/**
 * Acabado de cada material: la hierba tiene briznas, la madera vetas, la piedra grano y el agua ondas.
 * Se calcula en la tarjeta gráfica a partir de la posición, así que no hacen falta texturas ni descargas.
 */
import * as THREE from 'three';

export type Tipo = 'liso' | 'hierba' | 'hoja' | 'madera' | 'piedra' | 'agua' | 'pared' | 'teja' | 'roca' | 'tela';
const RECETA: Record<Tipo, { rugosidad: number; color: string; relieve?: string; fuerza?: number }> = {
  liso: { rugosidad: 0.46, color: '' },
  // Por arriba, prado con claros y manchas; por el canto, la capa de tierra con raíces y piedrecitas
  hierba: { rugosidad: 0.95, color: `float manto = ruido(vLocal * vec3(1.3, 0.0, 1.3)), fibra = ruido(vLocal * vec3(34.0, 9.0, 34.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.56, 0.13), smoothstep(0.45, 0.8, manto) * 0.55) * (0.5 + 0.2 * ruido(vLocal * 5.0) + 0.3 * fibra);
    float hondura = smoothstep(0.0, 0.035, -0.09 - 0.1 * ruido(vLocal * vec3(6.0, 0.0, 6.0)) - 0.05 * ruido(vLocal * vec3(26.0, 0.0, 26.0)) - vLocal.y);
    vec3 tierra = mix(vec3(0.2, 0.075, 0.045), vec3(0.33, 0.15, 0.08), ruido(vLocal * vec3(3.0, 16.0, 3.0))) * (0.65 + 0.6 * ruido(vLocal * 22.0));
    tierra = mix(tierra, vec3(0.62, 0.5, 0.46), smoothstep(0.74, 0.8, ruido(vLocal * vec3(9.0, 13.0, 9.0))));
    diffuseColor.rgb = mix(diffuseColor.rgb, tierra, hondura);`, relieve: 'p * vec3(22.0, 14.0, 22.0)', fuerza: 0.7 },
  hoja: { rugosidad: 0.82, color: 'diffuseColor.rgb *= 0.8 + 0.36 * ruido(vLocal * 7.0);' },
  madera: { rugosidad: 0.72, color: 'diffuseColor.rgb *= 0.74 + 0.46 * ruido(vLocal * vec3(26.0, 3.0, 26.0));', relieve: 'p * vec3(26.0, 3.0, 26.0)', fuerza: 0.3 },
  piedra: { rugosidad: 0.86, color: 'diffuseColor.rgb *= 0.8 + 0.16 * ruido(vLocal * 4.0) + 0.12 * ruido(vLocal * 42.0); if (vPared < 0.3) { vec2 b = abs(fract(vLocal.xz * 1.5) - 0.5); diffuseColor.rgb *= 1.0 - 0.2 * max(smoothstep(0.455, 0.49, b.x), smoothstep(0.455, 0.49, b.y)); }', relieve: 'p * 24.0', fuerza: 0.14 },
  // Fachada de azulejo, con las juntas y algo de suciedad que cae
  pared: { rugosidad: 0.62, color: 'vec2 q = (abs(vNorma.x) > 0.6 ? vLocal.zy : vLocal.xy) * vec2(4.0, 8.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 b = abs(fract(q) - 0.5); diffuseColor.rgb *= 1.0 - 0.17 * vPared * max(smoothstep(0.44, 0.5, b.x), smoothstep(0.4, 0.5, b.y)); diffuseColor.rgb *= 0.84 + 0.2 * ruido(vLocal * vec3(4.0, 0.8, 4.0));' },
  teja: { rugosidad: 0.5, color: 'diffuseColor.rgb *= (0.62 + 0.38 * smoothstep(0.0, 0.4, fract(vLocal.y * 12.0))) * (0.84 + 0.26 * ruido(vLocal * 6.0));' },
  roca: { rugosidad: 0.95, color: 'diffuseColor.rgb *= 0.36 + 0.5 * ruido(vLocal * vec3(2.2, 5.0, 2.2)) + 0.4 * ruido(vLocal * 9.0);', relieve: 'p * vec3(5.0, 9.0, 5.0)', fuerza: 2.2 },
  tela: { rugosidad: 0.88, color: 'diffuseColor.rgb *= 0.86 + 0.2 * ruido(vLocal * vec3(9.0, 3.0, 9.0));' },
  agua: { rugosidad: 0.08, color: 'diffuseColor.rgb *= 0.84 + 0.28 * ruido(vLocal * vec3(2.2, 1.0, 3.2));', relieve: 'p * vec3(3.4, 1.0, 5.0)', fuerza: 0.2 },
};
const DE_COLOR: Record<string, Tipo> = {
  '#4fcf8e': 'hierba', '#128a68': 'hoja', '#0e7256': 'hoja', '#2aa57c': 'hoja', '#ff9dc4': 'hoja', '#ffc0d9': 'hoja', '#ffdcea': 'hoja', '#2f9f6c': 'hoja', '#7fe0ae': 'hoja',
  '#8a4b38': 'madera', '#d5d3f0': 'piedra', '#4b4590': 'piedra', '#fff0d2': 'piedra', '#38c6ff': 'agua', '#f0c26a': 'madera',
};
export const tipoDe = (color: string): Tipo => DE_COLOR[color] ?? 'liso';
const RUIDO = `
varying vec3 vLocal;
varying vec3 vNorma;
float azar(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(azar(i), azar(i + vec3(1, 0, 0)), f.x), mix(azar(i + vec3(0, 1, 0)), azar(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(azar(i + vec3(0, 0, 1)), azar(i + vec3(1, 0, 1)), f.x), mix(azar(i + vec3(0, 1, 1)), azar(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

/** `contacto` oscurece un poco lo que toca el suelo, como la sombra que se junta en los rincones. */
export function acabar(m: THREE.MeshStandardMaterial, color: string, rugosidad?: number, contacto = false, propio?: Tipo) {
  const tipo = propio ?? tipoDe(color), r = RECETA[tipo];
  m.roughness = rugosidad ?? r.rugosidad;
  if (tipo === 'liso' && !contacto) return m;
  m.customProgramCacheKey = () => tipo + contacto;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal;\nvarying vec3 vNorma;\nvarying float vPared;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position; vNorma = normal; vPared = 1.0 - abs(normal.y);');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>${RUIDO}\nvarying float vPared;\n${r.relieve ? `uniform mat3 normalMatrix;\nfloat relieve(vec3 p) { return ruido(${r.relieve}); }` : ''}`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${r.color}\n${contacto ? 'if (vLocal.y > -0.02) diffuseColor.rgb *= mix(1.0, 0.62 + 0.38 * smoothstep(0.0, 0.42, vLocal.y), smoothstep(0.3, 0.8, vPared));' : ''}`);
    if (r.relieve) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = 0.012, h = relieve(vLocal); vec3 g = vec3(relieve(vLocal + vec3(e, 0, 0)) - h, relieve(vLocal + vec3(0, e, 0)) - h, relieve(vLocal + vec3(0, 0, e)) - h) / e; normal = normalize(normal - normalMatrix * g * ${((r.fuerza ?? 0) * 0.06).toFixed(4)}); }`);
    s.fragmentShader = f;
  };
  return m;
}
