/** Encabezado de sección: título con énfasis y texto. */
import { type ReactNode } from 'react';
import { Emph } from '@/shared/ui/Emph';

export function SectionHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className={`shead${children ? ' shead--row' : ''}`}>
      <div>
        <h2 className="shead__title">
          <Emph text={title} />
        </h2>
        {text ? <p className="shead__text">{text}</p> : null}
      </div>
      {children}
    </header>
  );
}
