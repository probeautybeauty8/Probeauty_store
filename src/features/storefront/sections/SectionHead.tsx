/** Encabezado de sección: título con énfasis y texto. */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { emphasisParts } from '@/core/format';

/**
 * Título con énfasis («*palabra*» en lila) partido en palabras, para que al desplazarse cada palabra
 * suba en ola (motion.css). Los lectores de pantalla leen el título entero, una sola vez.
 */
export function SplitTitle({ text }: { text: string }) {
  const parts = emphasisParts(text);
  let n = 0;
  return (
    <>
      <span className="sr-only">{parts.map((p) => p.text).join('')}</span>
      <span className="split" aria-hidden="true">
        {parts.map((part, i) => {
          const words = part.text.split(/(\s+)/).map((w, j) =>
            !w || /^\s+$/.test(w) ? (
              <Fragment key={j}>{w}</Fragment>
            ) : (
              <span key={j} className="split__w" style={{ '--w': n++ } as CSSProperties}>
                <span>{w}</span>
              </span>
            ),
          );
          return part.em ? (
            <em key={i} className="em">
              {words}
            </em>
          ) : (
            <Fragment key={i}>{words}</Fragment>
          );
        })}
      </span>
    </>
  );
}

export function SectionHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className={`shead${children ? ' shead--row' : ''}`}>
      <div>
        <h2 className="shead__title">
          <SplitTitle text={title} />
        </h2>
        {text ? <p className="shead__text">{text}</p> : null}
      </div>
      {children}
    </header>
  );
}
