/** Los botones de escuchar, en cualquier página que los tenga. Suenan siempre, aunque el sonido de la web esté apagado: los ha pulsado alguien. */
import { alEntrar } from './viaje';
import { callar, decir } from './voz';
alEntrar('body', (_, vida) => {
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-oye]'); if (!b) return;
    const voces = b.dataset.oye!.split(' '), n = Number(b.dataset.van ?? 0); b.dataset.van = String((n + 1) % voces.length);
    for (const x of document.querySelectorAll('.oye.suena')) x.classList.remove('suena');
    const turno = String(Math.random()); b.dataset.turno = turno; b.classList.add('suena');
    void decir(voces[n]).then(() => { if (b.dataset.turno === turno) b.classList.remove('suena'); });
  }, { signal: vida });
  vida.addEventListener('abort', callar);
});
