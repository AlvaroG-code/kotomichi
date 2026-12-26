/** Movimiento de los ejemplos de las pestañas. Con menos movimiento no hay nada automático, pero los botones funcionan. */
import { sonar } from '../lib/sonido';
import { aLaVista } from '../lib/telon';
import { alEntrar } from '../lib/viaje';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animaciones === 'no';

alEntrar('[data-ejemplo]', (panel, vida) => {
  const $ = <T extends HTMLElement>(s: string) => panel.querySelector<T>(s)!, $$ = <T extends HTMLElement>(s: string) => [...panel.querySelectorAll<T>(s)];

  /** Repite `f` mientras nadie toque el ejemplo. Espera con el ratón encima, y al elegir algo se detiene del todo. */
  function pasear(f: () => number) {
    if (quieto()) return;
    let encima = false, visto = false, reloj = 0;
    const quien = new AbortController(), { signal } = quien;
    panel.addEventListener('pointerenter', () => { encima = true; }, { signal });
    panel.addEventListener('pointerleave', () => { encima = false; }, { signal });
    const parar = () => { clearTimeout(reloj); quien.abort(); panel.dataset.parado = ''; };
    vida.addEventListener('abort', () => { clearTimeout(reloj); quien.abort(); });
    for (const t of ['pointerdown', 'keydown', 'focusin'] as const) panel.addEventListener(t, parar, { signal });
    const ojo = new IntersectionObserver(([e]) => { visto = e.isIntersecting; });
    ojo.observe(panel);
    const vuelta = () => { reloj = window.setTimeout(vuelta, encima || !visto || document.hidden ? 400 : f()); };
    reloj = window.setTimeout(vuelta, 1800);
  }
  /** Quita la clase de espera cuando el navegador ya ha pintado el estado inicial. */
  function entrar(el: HTMLElement, luego?: () => void) {
    if (quieto()) return luego?.();
    el.classList.add('anima', 'espera');
    setTimeout(() => { el.classList.remove('espera'); luego?.(); }, 420);
  }
  /** Cuenta hasta un número. Si el mismo hueco empieza otra cuenta, la anterior se deja. */
  const cuentas = new WeakMap<HTMLElement, number>();
  const contar = (el: HTMLElement, desde: number, hasta: number, ms: number) => {
    const mia = (cuentas.get(el) ?? 0) + 1;
    cuentas.set(el, mia);
    if (quieto()) { el.textContent = String(hasta); return; }
    const t0 = performance.now(), paso = (t: number) => { if (cuentas.get(el) !== mia) return; const f = Math.min(1, Math.max(0, t - t0) / ms); el.textContent = String(Math.round(desde + (hasta - desde) * (1 - (1 - f) ** 2))); if (f < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  };

  const ejemplos: Record<string, () => void> = {
    kanji() {
      const fichas = $$('.kanji'), radios = $$<HTMLInputElement>('[name=kanji]');
      const dibujar = (f: HTMLElement) => { f.classList.remove('dibuja'); void f.offsetWidth; if (!quieto()) f.classList.add('dibuja'); };
      const ver = (i: number) => { fichas.forEach((f, j) => f.classList.toggle('ver', i === j)); radios[i].checked = true; dibujar(fichas[i]); };
      dibujar(fichas[0]);
      radios.forEach((r, i) => r.addEventListener('change', () => { ver(i); sonar('pincel'); }));
      fichas.forEach((f) => f.querySelector('.otra')!.addEventListener('click', () => { dibujar(f); sonar('pincel'); }));
      let i = 0, primera = true;
      pasear(() => { if (primera) { primera = false; return 2600; } i = (i + 1) % fichas.length; ver(i); return 3000 + fichas[i].querySelectorAll('.trazo').length * 680; });
    },
    clasificacion() {
      const filas = $$('.corre'), dias = $$('.dias li');
      let turno = 0;
      const poner = (valores: number[], ms: number) => {
        const tope = Math.max(...valores), orden = valores.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
        orden.forEach((i, p) => {
          const f = filas[i], b = f.querySelector<HTMLElement>('.puntos b')!, antes = Number(f.style.getPropertyValue('--p'));
          f.style.setProperty('--p', String(p)); f.style.setProperty('--v', String(valores[i] / tope));
          f.querySelector('.puesto')!.textContent = String(p + 1);
          contar(b, Number(b.textContent), valores[i], ms);
          f.classList.toggle('adelanta', p < antes);
        });
        // El orden de lectura sigue al que se ve
        return () => orden.forEach((i) => filas[i].parentElement!.append(filas[i]));
      };
      const deDia = (d: number) => filas.map((f) => Number(f.dataset.dias!.split(',')[d]));
      const marcar = (d: number) => dias.forEach((l, i) => { l.classList.toggle('ya', i <= d); l.classList.toggle('hoy', i === d); });
      const semana = async () => {
        const mio = ++turno;
        for (let d = quieto() ? 6 : 0; d < 7; d++) {
          const ordenar = poner(deDia(d), 650); marcar(d);
          if (d === 6) ordenar();
          else await new Promise((r) => setTimeout(r, 950));
          if (mio !== turno) return;
        }
      };
      if (!quieto()) setTimeout(() => { if (!turno) void semana(); }, 350);
      const radios = $$<HTMLInputElement>('[name=periodo]');
      panel.addEventListener('change', () => { if (radios[1].checked) { turno++; poner(filas.map((f) => Number(f.dataset.total)), 900)(); } else { marcar(6); turno++; poner(deDia(6), 900)(); } });
      $('.otra').addEventListener('click', () => { radios[0].checked = true; void semana(); });
    },
    perfil() {
      const libro = $('.pasaporte'), sellos = $$<HTMLButtonElement>('.sello'), visados = $('.visados'), mision = $('.mision');
      const sellar = (s: HTMLButtonElement, si: boolean) => {
        s.classList.toggle('puesto', si); s.setAttribute('aria-pressed', String(si));
        if (si && !quieto()) setTimeout(() => { visados.classList.remove('golpe'); void visados.offsetWidth; visados.classList.add('golpe'); }, 290);
      };
      const dados = sellos.filter((s) => s.classList.contains('puesto'));
      if (!quieto()) dados.forEach((s) => s.classList.remove('puesto'));
      entrar(libro, () => {
        if (quieto()) return;
        for (const c of $$('[data-hasta]')) setTimeout(() => contar(c, 0, Number(c.dataset.hasta), 1100), 900);
        dados.forEach((s, i) => setTimeout(() => sellar(s, true), 1500 + i * 620));
      });
      if (!quieto()) for (const c of $$('[data-hasta]')) c.textContent = '0';
      for (const s of sellos) s.addEventListener('click', () => { const si = !s.classList.contains('puesto'); sellar(s, si); setTimeout(() => sonar(si ? 'sello' : 'despegar'), si && !quieto() ? 290 : 0); mision.textContent = s.dataset.mision!; });
    },
  };
  void aLaVista.then(() => { if (!vida.aborted) ejemplos[panel.dataset.ejemplo!]?.(); });
});
