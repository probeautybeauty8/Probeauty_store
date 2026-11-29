/** Lista editable con orden (avisos, carátulas, pasos, preguntas). */
import { type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';

export function ListEditor<T>({
  items,
  onChange,
  render,
  blank,
  addLabel,
  max = 12,
  min = 0,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  render: (item: T, set: (v: T) => void, i: number) => ReactNode;
  blank: () => T;
  addLabel: string;
  max?: number;
  /** Mínimo de elementos: con menos no se puede quitar (la portada siempre tiene una carátula). */
  min?: number;
}) {
  const move = (i: number, d: number) => {
    const next = [...items];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };
  return (
    <div className="listed">
      {items.map((it, i) => (
        <div key={i} className="listed__item">
          <div className="listed__fields">{render(it, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}</div>
          <div className="listed__tools">
            <button
              type="button"
              className="icon-btn"
              onClick={() => move(i, -1)}
              disabled={i === 0}
              aria-label="Subir"
            >
              <ArrowUp />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => move(i, 1)}
              disabled={i === items.length - 1}
              aria-label="Bajar"
            >
              <ArrowDown />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => onChange(items.filter((_, k) => k !== i))}
              disabled={items.length <= min}
              aria-label="Quitar"
            >
              <X />
            </button>
          </div>
        </div>
      ))}
      {items.length < max ? (
        <button type="button" className="btn btn--soft btn--sm" onClick={() => onChange([...items, blank()])}>
          <Plus /> {addLabel}
        </button>
      ) : null}
    </div>
  );
}
