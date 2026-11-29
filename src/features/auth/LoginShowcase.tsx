/**
 * Panel del inicio de sesión: frases dedicadas a la dueña sobre un fondo ciruela con las flores de la
 * escena encendidas en lila, destellos y un brillo que cruza como en un espejo de polvera.
 *  - Las frases pasan solas; cada barra de abajo se llena con el tiempo (CSS) y al llenarse pasa a la siguiente.
 *  - Se pausan con el mouse o el foco encima; tocar una barra salta a esa frase y detiene el avance solo.
 *  - Con «reducir movimiento» no avanzan solas: queda la primera y se cambian tocando las barras.
 */
import { useState, type CSSProperties } from 'react';
import { Emph } from '@/shared/ui/Emph';
import { FloralScene } from '@/features/auth/FloralScene';

const PHRASES = [
  {
    label: 'Tienda',
    title: 'Tu tienda, *siempre* lista para enamorar.',
    text: 'Lo que cambias aquí se ve en tu página en cuanto guardas.',
  },
  {
    label: 'Clientas',
    title: 'Cada pedido llega con su *tono* y su nombre.',
    text: 'Arman su bolsa y te la mandan por WhatsApp, lista para responder.',
  },
  {
    label: 'Productos',
    title: 'Sube un producto en *segundos*.',
    text: 'Desde tu celular: fotos, precio y tonos. Solo el nombre es obligatorio.',
  },
  {
    label: 'Estilo',
    title: 'Maquillaje 100 % *original*, elegido por ti.',
    text: 'Tu logo, tus fotos y tus colores en cada rincón de la tienda.',
  },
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

export function LoginShowcase() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const phrase = PHRASES[index] ?? PHRASES[0]!;

  return (
    <section className="show" aria-label="Pro Beauty">
      <div className="show__flora" aria-hidden="true">
        <FloralScene />
      </div>
      <div className="show__aura" aria-hidden="true" />
      <div className="show__gloss" aria-hidden="true" />
      {SPARKS.map((sp, i) => (
        <svg
          key={i}
          className="show__spark"
          viewBox="0 0 24 24"
          aria-hidden="true"
          style={{ '--x': `${sp.x}%`, '--y': `${sp.y}%`, '--s': `${sp.s}px`, '--d': `${sp.d}s` } as CSSProperties}
        >
          <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12C7.5 10.2 11.1 6.6 12 0Z" />
        </svg>
      ))}
      <svg key={`beso-${index}`} className="show__lips" viewBox="440 -10 380 240" aria-hidden="true">
        <use href="#pb-logo-labios" />
      </svg>

      <div className="show__copy">
        <p className="show__script" aria-hidden="true">
          feel &amp; look beautiful
        </p>
        <h2 key={`t-${index}`} className="show__title">
          <Emph text={phrase.title} />
        </h2>
        <p key={`p-${index}`} className="show__text">
          {phrase.text}
        </p>
      </div>

      <div className={`show__tabs${auto ? '' : ' is-manual'}`}>
        {PHRASES.map((p, i) => (
          <button
            key={p.label}
            type="button"
            className={`show__tab${i === index ? ' is-on' : ''}${i < index ? ' is-done' : ''}`}
            aria-current={i === index ? 'true' : undefined}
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
            <span className="show__label">{p.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
