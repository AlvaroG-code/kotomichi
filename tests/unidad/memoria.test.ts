/** Las reglas de los estados, y que el navegador y la base de datos hagan la misma cuenta. */
import { describe, expect, it } from 'vitest';
import { distancia, espera, falta, recuerda, responder, sumar, type Medida, type Modo } from '../../src/lib/memoria';

const NADA: Medida = { estado: 0, dias_acierto: 0, fallos: 0, memoria: 0, proxima: null };
const bien = (m: Medida, dia: string, modo: Modo = 'ja') => responder(m, { dia, bien: true, modo }), mal = (m: Medida, dia: string) => responder(m, { dia, bien: false });
/** Acierta cada vez que toca. */
function alDia(veces: number, modos: Modo[] = ['ja', 'oido', 'es']) { let m = NADA, dia = '2027-01-01'; const pasos = [m]; for (let i = 0; i < veces; i++) { m = bien(m, dia, modos[i % modos.length]); dia = m.proxima!; pasos.push(m); } return pasos; }

describe('estados', () => {
  it('quien acierta siempre pasa por los cuatro y lo ve cada vez menos', () => {
    const pasos = alDia(6);
    expect(pasos.map((p) => p.estado)).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect(pasos.slice(1, 5).map((p, i) => distancia(i ? pasos[i].proxima! : '2027-01-01', p.proxima!))).toEqual([1, 3, 20, 21]);
    expect(pasos.slice(1).every((p, i) => !i || espera(p) >= espera(pasos[i]))).toBe(true);
  });
  it('muchos aciertos el mismo día cuentan como uno', () => {
    let m = NADA; for (let i = 0; i < 20; i++) m = bien(m, '2027-01-01', 'oido');
    expect(m).toMatchObject({ estado: 1, dias_acierto: 1, proxima: '2027-01-02' });
  });
  it('sin acertarla de oído no llega a «casi aprendida», y sin el español no llega a «aprendida»', () => {
    expect(alDia(9, ['ja', 'es']).at(-1)!.estado).toBe(1);
    expect(alDia(9, ['ja', 'oido']).at(-1)!.estado).toBe(2);
  });
  it('fallar baja un estado como mucho, aunque se falle varias veces ese día, y nunca a cero', () => {
    const [uno, , casi, , sabida] = alDia(5).slice(1);
    let m = sabida; for (let i = 0; i < 4; i++) m = mal(m, sabida.proxima!);
    expect(m).toMatchObject({ estado: 2, fallos: 4, proxima: sumar(sabida.proxima!, 1) }); expect(m.memoria).toBeLessThan(sabida.memoria);
    // Acertarla después, el mismo día, no la devuelve arriba
    expect(bien(m, sabida.proxima!)).toMatchObject({ estado: 2, proxima: sumar(sabida.proxima!, 1) });
    expect(mal(casi, casi.proxima!).estado).toBe(1);
    let u = uno; for (let i = 1; i < 6; i++) u = mal(u, sumar('2027-01-01', i));
    expect(u.estado).toBe(1); expect(mal(NADA, '2027-01-01').estado).toBe(0);
  });
  it('fallar a la primera y acertar después la deja en curso y vuelve mañana', () => {
    expect(bien(mal(NADA, '2027-01-01'), '2027-01-01')).toMatchObject({ estado: 1, dias_acierto: 1, proxima: '2027-01-02' });
  });
  it('lo que ya estaba en curso antes de haber repaso sigue contando', () => {
    expect(bien({ ...NADA, estado: 1, dias_acierto: 1 }, '2027-01-05')).toMatchObject({ estado: 1, dias_acierto: 2 });
  });
  it('un reloj atrasado no borra nada', () => {
    const m = bien(NADA, '2027-01-10'); expect(bien(m, '2027-01-02')).toMatchObject({ ultimo: '2027-01-10', dias_acierto: 1 });
  });
  it('cada fallo hace que se recuerde menos y cada día que pasa también', () => {
    expect(recuerda(10, 10)).toBeCloseTo(0.9, 6); expect(recuerda(10, 0)).toBe(1); expect(recuerda(10, 40)).toBeLessThan(recuerda(10, 20)); expect(recuerda(0, 3)).toBe(0);
  });
  it('dice lo que falta para subir', () => {
    expect(falta(NADA)).toContain('En curso');
    expect(falta(bien(NADA, '2027-01-01'))).toBe('Para «Casi aprendida» falta acertar en 2 días más y acertarla de oído.');
    expect(falta(alDia(5)[5])).toContain('Ya la sabes');
  });
});
it('los días no se tuercen con el cambio de hora', () => { expect(sumar('2027-03-27', 2)).toBe('2027-03-29'); expect(sumar('2026-12-31', 1)).toBe('2027-01-01'); expect(distancia('2027-10-30', '2027-11-01')).toBe(2); });
