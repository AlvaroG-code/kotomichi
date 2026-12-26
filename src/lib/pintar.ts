/** Dibuja una frase japonesa con su lectura encima. La usan igual las páginas y los ejercicios. */
import { golpes, grupos } from './japones';
const seguro = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** `marca` es la pieza que se resalta. Cada golpe lleva su kana, para quitarle la lectura cuando se aprende. */
export function pintarJa(ja: string, marca?: string): string {
  let i = 0;
  // La puntuación va pegada a la última sílaba, para que nunca se quede sola en otra línea
  const signo = (p?: string) => !!p && /^[。、？！「」…]+$/.test(p), pu = (p: string) => `<span class="pu" style="--i:${i}">${p}</span>`;
  const dentro = grupos(ja).map((g) => `<span class="g">${g.map((p, n) => {
    if (signo(p)) return n ? '' : pu(p);
    const r = golpes(p).map((s) => `<ruby style="--i:${i++}"${s.sabe ? ` data-k="${s.sabe}"` : ''}>${seguro(s.t)}<rt aria-hidden="true">${s.ro}</rt></ruby>`);
    if (signo(g[n + 1])) r.push(`<span class="junto">${r.pop()}${pu(g[n + 1])}</span>`);
    return `<span class="pz${p === marca ? ' marca' : ''}">${r.join('')}</span>`;
  }).join('')}</span>`).join(' ');
  return `<span class="fr" lang="ja">${dentro}</span>`;
}
/** Si el texto es japonés lo dibuja con lectura; si no, tal cual. */
export const pintar = (t: string) => (/[ぁ-ヶ]/.test(t) ? pintarJa(t) : /[一-龠]/.test(t) ? `<span lang="ja">${seguro(t)}</span>` : seguro(t));
/** Textos en español con palabras japonesas dentro: solo lo japonés lleva lectura. */
export const pintarMezcla = (t: string) => t.split(/([ぁ-ヶー一-龠]+)/).map((p, i) => (i % 2 ? `<span class="mz">${pintar(/^こん(にち|ばん)は$/.test(p) ? p : p.replace(/(.)は$/, '$1-は'))}</span>` : p.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`))).join('');
/** El botón de escuchar. Con varios archivos, cada toque pasa a la siguiente voz. */
export const botonVoz = (archivos: (string | undefined)[], que: string, clase = '') => `<button type="button" class="oye${clase && ` ${clase}`}" data-oye="${archivos.filter(Boolean).join(' ')}" aria-label="${seguro(que)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.7 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`;
/** Esconde la lectura de los kana que ya se saben. Al tocar una frase se vuelve a ver. */
export function sabidos(el: HTMLElement, cuales: Set<string>) { for (const r of el.querySelectorAll<HTMLElement>('ruby[data-k]')) r.classList.toggle('sabida', cuales.has(r.dataset.k!)); }
