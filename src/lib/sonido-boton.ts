/** Interruptor de sonido del menú y puerta del cajón. */
import { activar, activo, sonar } from './sonido';
const botones = [...document.querySelectorAll<HTMLButtonElement>('[data-sonido]')];
const pintar = () => botones.forEach((b) => b.setAttribute('aria-checked', String(activo())));
for (const b of botones) { b.hidden = false; b.addEventListener('click', () => { activar(!activo()); sonar('nota'); }); }
document.addEventListener('kotomichi:sonido', pintar);
pintar();
document.getElementById('cajon')?.addEventListener('beforetoggle', () => sonar('puerta'));
