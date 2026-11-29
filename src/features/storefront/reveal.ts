/**
 * Entradas al bajar por la tienda en los navegadores sin animaciones atadas al desplazamiento
 * (Firefox, Safari anterior a la versión 26). Usa los mismos fotogramas de motion.css, pero cada pieza
 * entra una sola vez, cuando llega a la pantalla. Lo que ya se ve al abrir la página no se toca (esconderlo
 * daría un parpadeo). Los efectos que dependen del dedo (la portada que se aleja, el paralaje) se omiten.
 * Con «reducir movimiento», o donde motion.css ya funciona, no hace nada.
 */

/** [qué piezas, qué animación, variable CSS con su lugar en la fila para escalonar] */
const PIEZAS: [string, string, string?][] = [
  ['.split__w > span', 'pb-palabra', '--w'],
  ['.shead__text, .about__text > p, .about__text > .btn, .banner__copy > *', 'pb-subir'],
  ['.cine__item > .cine__card', 'pb-desde-derecha', '--i'],
  ['.rail__track > * > .pcard__in', 'pb-tarjeta', '--i'],
  ['.grid > *', 'pb-tarjeta', '--c'],
  ['.about__media', 'pb-cortina'],
  ['.steps li', 'pb-subir', '--i'],
  ['.wphone__fig', 'pb-telefono'],
  ['.faq__item', 'pb-subir', '--i'],
  ['.reel__frame', 'reel-abrir'],
];

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function initReveal(): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => {};
  if (CSS.supports('animation-timeline: view()')) return () => {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  document.documentElement.classList.add('rv-on');

  const seen = new WeakSet<Element>();
  const meta = new WeakMap<Element, { name: string; step: string | undefined }>();

  const play = (el: HTMLElement) => {
    const info = meta.get(el);
    if (!info) return;
    const n = info.step ? parseFloat(getComputedStyle(el).getPropertyValue(info.step)) || 0 : 0;
    const delay = Math.min(n, 8) * 70;
    el.style.animation = `${info.name} 0.9s ${EASE} ${delay}ms both`;
    el.classList.remove('rv');
    // Al terminar se quita: así no estorba a los efectos al pasar el mouse
    const done = (ev: AnimationEvent) => {
      if (ev.target !== el) return;
      el.style.animation = '';
      el.removeEventListener('animationend', done);
    };
    el.addEventListener('animationend', done);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        play(e.target as HTMLElement);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );

  const scan = (initial: boolean) => {
    for (const [sel, name, step] of PIEZAS) {
      for (const el of document.querySelectorAll<HTMLElement>(sel)) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (initial && el.getBoundingClientRect().top < innerHeight) continue;
        meta.set(el, { name, step });
        el.classList.add('rv');
        io.observe(el);
      }
    }
  };

  scan(true);
  // El catálogo y las secciones llegan después (datos de Supabase): se suman al aparecer
  let raf = 0;
  const mo = new MutationObserver(() => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      scan(false);
    });
  });
  mo.observe(document.getElementById('contenido') ?? document.body, { childList: true, subtree: true });

  return () => {
    mo.disconnect();
    io.disconnect();
    cancelAnimationFrame(raf);
  };
}
