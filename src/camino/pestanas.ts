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
    kana() {
      const tabla = $('.tabla'), fichas = $$<HTMLButtonElement>('.ficha'), DICE: Record<string, string> = { bien: 'Ya lo dominas.', curso: 'Lo estás aprendiendo.', nada: 'Todavía no lo has visto.' };
      const onda = (ms: number) => { tabla.style.setProperty('--onda', '38ms'); setTimeout(() => tabla.style.setProperty('--onda', '0ms'), ms); };
      const elegir = (b: HTMLButtonElement) => {
        for (const f of fichas) { f.classList.toggle('elegida', f === b); f.setAttribute('aria-pressed', String(f === b)); }
        const { hira, kata, lee, estado } = b.dataset;
        $('[data-par]').textContent = `${hira} ${kata}`; $('.detalle [data-lee]').textContent = lee!; $('[data-dice]').textContent = DICE[estado!];
        if (!quieto()) $('[data-par]').animate([{ scale: 0.6, rotate: '-8deg' }, { scale: 1.15, rotate: '4deg' }, { scale: 1, rotate: '0deg' }], { duration: 320, easing: 'ease-out' });
      };
      if (!quieto()) tabla.classList.add('saluda');
      fichas.forEach((f, i) => f.addEventListener('click', () => { elegir(f); sonar('nota', i % 5); }));
      // La isla de al lado cambia con la tabla, en 3D o en la fotografía
      const isla = document.querySelector<HTMLElement>('[data-isla=tab-kana]')!, foto = isla.querySelector('img')!;
      const silabario = (kata: boolean) => {
        onda(1300); tabla.classList.toggle('kata', kata);
        isla.dataset.gesto = kata ? 'kata' : 'hira';
        isla.dispatchEvent(new CustomEvent('gesto', { detail: isla.dataset.gesto }));
        foto.src = foto.src.replace(/tab-kana(-kata)?\./, `tab-kana${kata ? '-kata' : ''}.`);
        foto.alt = `Carácter ${kata ? 'ア' : 'あ'} en volumen`;
      };
      panel.addEventListener('change', (e) => { silabario((e.target as HTMLInputElement).value === 'kata'); sonar('papel'); });
      let n = 0;
      pasear(() => {
        n++;
        if (n % 11 === 0) { const kata = !tabla.classList.contains('kata'); silabario(kata); $<HTMLInputElement>(`[value=${kata ? 'kata' : 'hira'}]`).checked = true; return 2200; }
        elegir(fichas[(n - Math.floor(n / 11)) % fichas.length]);
        return 1100;
      });
    },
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
    vocabulario() {
      const naipes = $$('.naipe'), radios = $$<HTMLInputElement>('[name=palabra]'), girar = $<HTMLButtonElement>('.girar');
      let actual = 0, habla = 0;
      const lado = (dorso: boolean) => { naipes[actual].classList.toggle('vuelta', dorso); girar.setAttribute('aria-pressed', String(dorso)); girar.textContent = dorso ? 'Ver la palabra' : 'Ver el significado'; };
      const decir = async () => {
        if (quieto()) return;
        const mio = ++habla, n = naipes[actual], bola = n.querySelector<SVGElement>('.voz')!;
        n.classList.add('habla');
        for (const m of n.querySelectorAll<SVGElement>('[data-m]')) {
          m.classList.add('suena'); bola.style.transform = `translate(${m.dataset.x}px, ${m.dataset.y}px)`;
          await new Promise((r) => setTimeout(r, 330));
          m.classList.remove('suena');
          if (mio !== habla) break;
        }
        n.classList.remove('habla');
      };
      const poner = (i: number) => {
        if (i === actual) return;
        const sale = naipes[actual];
        sale.classList.remove('vuelta');
        if (!quieto()) { sale.classList.add('sale'); sale.addEventListener('animationend', () => sale.classList.remove('sale'), { once: true }); }
        actual = i; radios[i].checked = true; lado(false);
        naipes.forEach((n, j) => { const p = (j - i + naipes.length) % naipes.length; n.dataset.pos = String(p); n.style.setProperty('--p', String(p)); n.inert = p > 0; });
        setTimeout(decir, 420);
      };
      entrar($('.lista'), () => setTimeout(decir, 500));
      radios.forEach((r, i) => r.addEventListener('change', () => { poner(i); sonar('papel'); }));
      const voltear = () => { const v = !naipes[actual].classList.contains('vuelta'); lado(v); sonar('papel'); if (!v) void decir(); };
      girar.addEventListener('click', voltear);
      $('.mazo').addEventListener('click', voltear);
      let f = 0;
      pasear(() => { f = (f + 1) % 2; if (f) { lado(true); return 2600; } poner((actual + 1) % naipes.length); return 2700; });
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
