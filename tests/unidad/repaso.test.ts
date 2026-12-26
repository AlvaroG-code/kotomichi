/** Las tarjetas del repaso: que toque lo que toca y que ninguna pregunta tenga dos respuestas buenas. */
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KANA } from '../../src/data/curso/kana';
import { cortoDe, PALABRAS } from '../../src/data/curso/palabras';
import { PARECIDAS } from '../../src/data/curso/repartir';
import type { Repaso } from '../../src/lib/invitado';
import { acierta, golpes } from '../../src/lib/japones';
import { cajonDe, CAJONES, modoDe, tarjetas, tocan } from '../../src/lib/repaso';
import { archivoVoz, vozEjercicio, VOCES_PALABRA } from '../../src/lib/voz';

const cosa = (tipo: Repaso['tipo'], item: string, mas: Partial<Repaso> = {}): Repaso => ({ tipo, item, estado: 1, dias_acierto: 1, fallos: 0, memoria: 2, proxima: '2027-01-10', dificultad: 3, ultimo: '2027-01-08', fallado: null, de_oido: false, del_espanol: false, ...mas });
const HOY = '2027-01-10';

describe('qué toca hoy', () => {
  it('lo de hoy y lo atrasado, y primero lo que está más cerca de olvidarse', () => {
    const lista = [cosa('palabra', 'ねこ', { memoria: 30 }), cosa('palabra', 'いぬ', { proxima: '2027-01-11' }), cosa('kana', 'あ', { memoria: 1, ultimo: '2027-01-01', proxima: '2027-01-02' }), cosa('palabra', 'いえ', { proxima: null, ultimo: null, memoria: 0 })];
    expect(tocan(lista, HOY).map((r) => r.item)).toEqual(['いえ', 'あ', 'ねこ']);
  });
  it('ni las partículas ni lo que nunca se ha respondido', () => {
    expect(tocan([cosa('palabra', 'です'), cosa('palabra', 'じゃないです'), cosa('palabra', 'ねこ', { estado: 0, dias_acierto: 0 })], HOY)).toEqual([]);
    expect(tocan([cosa('palabra', 'ねこ', { estado: 0, dias_acierto: 0, fallos: 2 })], HOY)).toHaveLength(1);
  });
  it('cada fecha va a su cajón', () => {
    const en = (proxima: string | null) => CAJONES[cajonDe(cosa('kana', 'あ', { proxima }), HOY)].nombre;
    expect([null, '2027-01-03', HOY, '2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-17', '2027-01-18'].map(en)).toEqual(['Hoy', 'Hoy', 'Hoy', 'Mañana', 'En 2 o 3 días', 'En 2 o 3 días', 'Esta semana', 'Esta semana', 'Más adelante']);
  });
  it('pregunta por lo que falta para subir', () => {
    expect(modoDe(cosa('palabra', 'ねこ'))).toBe('oido');
    expect(modoDe(cosa('palabra', 'ねこ', { dias_acierto: 2, de_oido: true }))).toBe('es');
    expect(modoDe(cosa('palabra', 'ねこ', { fallado: '2027-01-08' }))).toBe('ja');
  });
});

describe('las preguntas', () => {
  const FORMAS: Partial<Repaso>[] = [{ fallado: '2027-01-08' }, {}, { dias_acierto: 2, de_oido: true }, { estado: 2, dias_acierto: 2, de_oido: true }];
  const todas = [...KANA.flatMap((k) => [cosa('kana', k.hira), cosa('kana', k.kata)]), ...PALABRAS.map((p) => cosa('palabra', p.ja))], saben = new Set(KANA.map((k) => k.hira));
  let n = 3; const azar = () => (n = (n * 16807) % 2147483647) / 2147483647;
  it('todas las palabras y los kana, de todas las formas, tienen una sola respuesta buena y su audio', () => {
    const ropa = (a: string, b: string) => PARECIDAS.some((g) => g.includes(a) && g.includes(b)), deEs = new Map(PALABRAS.map((p) => [cortoDe(p.ja), p.ja]));
    for (let vez = 0; vez < 5; vez++) for (const f of FORMAS) for (const e of tarjetas(todas.map((t) => ({ ...t, ...f })), saben, azar)) {
      const donde = JSON.stringify(e), [item] = e.mide!;
      expect(e.mide, donde).toHaveLength(1); expect(e.porque, donde).toMatch(/[.»?!]$/);
      const suena = vozEjercicio(e); if (suena) expect(existsSync(`public${suena}`), suena).toBe(true);
      if (e.t === 'oir') expect(suena, donde).toBeTruthy();
      if (e.t === 'elegir' || e.t === 'oir') {
        expect(new Set(e.opciones).size, donde).toBe(4);
        for (const o of e.opciones.slice(1)) {
          const otra = deEs.get(o); if (otra && [...item].length > 1) expect(ropa(otra, item), donde).toBe(false);
          if ('を' === o && 'お' === item || 'お' === o && 'を' === item || 'ヲ' === o && 'オ' === item || 'オ' === o && 'ヲ' === item) throw new Error(donde);
        }
      }
      if (e.t === 'armar') { expect(e.sobran.length, donde).toBeGreaterThan(1); for (const s of e.sobran) expect(golpes(e.ja).some((g) => g.t === s), donde).toBe(false); }
      if (e.t === 'escribir') { expect(acierta(e.ja, e.ja)).toBe(true); expect(PARECIDAS.flat()).not.toContain(e.ja); }
    }
  });
  it('dos cosas distintas nunca se preguntan igual', () => {
    const es = PALABRAS.map((p) => cortoDe(p.ja)); expect(es.filter((x, i) => es.indexOf(x) !== i)).toEqual([]);
  });
  it('cada palabra está en las dos voces', () => { for (const p of PALABRAS) for (const q of VOCES_PALABRA) expect(existsSync(`public${archivoVoz(q, p.ja)}`), `${q} ${p.ja}`).toBe(true); });
});
