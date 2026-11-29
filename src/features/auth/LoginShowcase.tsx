/**
 * Panel del inicio de sesión (computadora): frases generales de Pro Beauty sobre un fondo ciruela con las
 * flores de la escena encendidas en lila, destellos y un brillo que cruza como en un espejo de polvera.
 *  - Las frases pasan solas; cada barra de abajo se llena con el tiempo (CSS) y al llenarse pasa a la siguiente.
 *  - Se pausan con el mouse o el foco encima; tocar una barra salta a esa frase y detiene el avance solo.
 *  - Con mouse: una luz sigue al cursor y las capas (flores, destellos, labios) se mueven a distinta
 *    profundidad. Con «reducir movimiento» todo queda quieto y las frases se cambian tocando las barras.
 *  - Los textos no dicen qué se hace adentro: son frases de la marca.
 */
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Emph } from '@/shared/ui/Emph';
import { FloralScene } from '@/features/auth/FloralScene';

const PHRASES = [
  { title: 'Tu brillo empieza *aquí*.', text: 'Qué alegría tenerte de vuelta en Pro Beauty.' },
  { title: 'Belleza que se *siente*.', text: 'Cada tono, elegido con cariño.' },
  { title: 'Hoy también *brillas*.', text: 'Un toque de color lo cambia todo.' },
  { title: 'Lo bonito se *comparte*.', text: 'Gracias por ser parte de Pro Beauty.' },
];

/** Destellos: posición y ritmo fijos (no cambian entre visitas). */
const SPARKS = [
  { x: 14, y: 18, s: 18, d: 0 },
  { x: 78, y: 12, s: 12, d: 1.6 },
  { x: 88, y: 44, s: 22, d: 0.8 },
  { x: 8, y: 62, s: 11, d: 2.4 },
  { x: 62, y: 30, s: 9, d: 3.1 },
  { x: 30, y: 84, s: 14, d: 1.2 },
];

/** La luz y la profundidad siguen al cursor (en toda la página, para que el panel responda desde el formulario). */
function usePointerDepth(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let x = 0.5;
    let y = 0.4;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = Math.min(1.2, Math.max(-0.2, (e.clientX - r.left) / r.width));
      y = Math.min(1.2, Math.max(-0.2, (e.clientY - r.top) / r.height));
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty('--mx', x.toFixed(3));
        el.style.setProperty('--my', y.toFixed(3));
      });
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}

export function LoginShowcase() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const phrase = PHRASES[index] ?? PHRASES[0]!;
  const ref = useRef<HTMLElement>(null);
  usePointerDepth(ref);

  return (
    <section ref={ref} className="show" aria-label="Pro Beauty">
      <div className="show__flora" aria-hidden="true">
        <FloralScene />
      </div>
      <div className="show__aura" aria-hidden="true" />
      <div className="show__light" aria-hidden="true" />
      <div className="show__gloss" aria-hidden="true" />
      <div className="show__sparks" aria-hidden="true">
        {SPARKS.map((sp, i) => (
          <svg
            key={i}
            className="show__spark"
            viewBox="0 0 24 24"
            style={{ '--x': `${sp.x}%`, '--y': `${sp.y}%`, '--s': `${sp.s}px`, '--d': `${sp.d}s` } as CSSProperties}
          >
            <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12C7.5 10.2 11.1 6.6 12 0Z" />
          </svg>
        ))}
      </div>
      <div className="show__lipswrap" aria-hidden="true">
        <svg key={`beso-${index}`} className="show__lips" viewBox="440 -10 380 240">
          <use href="#pb-logo-labios" />
        </svg>
      </div>

      <div className="show__copy">
        <h2 key={`t-${index}`} className="show__title">
          <Emph text={phrase.title} />
        </h2>
        <p key={`p-${index}`} className="show__text">
          {phrase.text}
        </p>
        <p className="show__script" aria-hidden="true">
          feel &amp; look beautiful
        </p>
      </div>

      <div className={`show__tabs${auto ? '' : ' is-manual'}`}>
        {PHRASES.map((p, i) => (
          <button
            key={p.title}
            type="button"
            className={`show__tab${i === index ? ' is-on' : ''}${i < index ? ' is-done' : ''}`}
            aria-current={i === index ? 'true' : undefined}
            aria-label={`Frase ${i + 1} de ${PHRASES.length}`}
            onClick={() => {
              setAuto(false);
              setIndex(i);
            }}
          >
            <span className="show__bar">
              <span
                className="show__fill"
                onAnimationEnd={() => {
                  if (auto && i === index) setIndex((index + 1) % PHRASES.length);
                }}
              />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
