/**
 * Lista desplegable con el estilo de Pro Beauty (en lugar de la ventanita del sistema):
 *  - Computadora: un menú de vidrio que se abre debajo del campo (o arriba si no cabe). Teclado completo:
 *    flechas, Inicio/Fin, Enter o espacio para elegir, Esc para cerrar y una letra para saltar a esa opción.
 *  - Celular o pantalla táctil: una hoja que sube desde abajo con opciones grandes; se cierra al elegir,
 *    tocando fuera o arrastrándola hacia abajo.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { Sheet } from '@/shared/ui/Sheet';

export interface SelectOption {
  value: string;
  label: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function Select({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  /** Nombre del campo (título de la hoja en el celular y nombre para lectores de pantalla). */
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ left: number; top: number; width: number; up: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^\w-]/g, '');
  const selected = options.findIndex((o) => o.value === value);
  const current = options[selected];

  const openMenu = () => {
    setSheet(matchMedia('(max-width: 759px), (pointer: coarse)').matches);
    setActive(Math.max(0, selected));
    setOpen(true);
  };
  const close = (focusBack = true) => {
    setOpen(false);
    setPos(null);
    if (focusBack) requestAnimationFrame(() => btn.current?.focus());
  };
  const pick = (v: string) => {
    if (v !== value) onChange(v);
    close();
  };

  // Computadora: el menú se coloca bajo el campo (o encima si abajo no cabe) y lo sigue al desplazarse
  useLayoutEffect(() => {
    if (!open || sheet) return;
    const place = () => {
      const r = btn.current?.getBoundingClientRect();
      if (!r) return;
      const h = Math.min(330, options.length * 46 + 14);
      const below = innerHeight - r.bottom;
      const up = below < h + 16 && r.top > below;
      setPos({ left: r.left, width: r.width, top: up ? r.top - 6 : r.bottom + 6, up });
    };
    place();
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => {
      removeEventListener('resize', place);
      removeEventListener('scroll', place, true);
    };
  }, [open, sheet, options.length]);

  // Computadora: tocar fuera cierra; al abrir, el foco va a la lista
  useEffect(() => {
    if (!open || sheet) return;
    list.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || list.current?.contains(t)) return;
      close(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
    // close solo cambia el estado local; el efecto se arma una vez por apertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sheet]);

  useEffect(() => {
    if (open && !sheet) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, sheet]);

  const onListKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1;
    if (e.key === 'ArrowDown') setActive((a) => Math.min(last, a + 1));
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key === 'Enter' || e.key === ' ') {
      const o = options[active];
      if (o) pick(o.value);
    } else if (e.key === 'Escape') close();
    else if (e.key === 'Tab') {
      close(false);
      return;
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Una letra salta a la siguiente opción que empieza con ella
      const k = norm(e.key);
      const order = [...options.keys()].map((i) => (active + 1 + i) % options.length);
      const hit = order.find((i) => norm(options[i]?.label ?? '').startsWith(k));
      if (hit !== undefined) setActive(hit);
    } else return;
    e.preventDefault();
    // Que Esc no cierre también la hoja que contiene este campo
    e.stopPropagation();
  };

  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      openMenu();
    }
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`input sselect${className ? ` ${className}` : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open && !sheet ? `${uid}-lista` : undefined}
        aria-label={`${label}: ${current?.label ?? 'sin elegir'}`}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onButtonKey}
      >
        <span className="sselect__value">{current?.label ?? 'Elige una opción'}</span>
        <ChevronDown className="sselect__chev" aria-hidden="true" />
      </button>

      {open && !sheet && pos
        ? createPortal(
            <div
              ref={list}
              id={`${uid}-lista`}
              role="listbox"
              tabIndex={-1}
              aria-label={label}
              aria-activedescendant={`${uid}-o${active}`}
              className={`spop glass glass-strong${pos.up ? ' is-up' : ''}`}
              style={{ left: pos.left, top: pos.top, width: Math.max(pos.width, 200) }}
              onKeyDown={onListKey}
            >
              {options.map((o, i) => (
                <div
                  key={o.value}
                  id={`${uid}-o${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={o.value === value}
                  className={`spop__opt${i === active ? ' is-active' : ''}`}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(o.value)}
                >
                  <span>{o.label}</span>
                  {o.value === value ? <Check aria-hidden="true" /> : null}
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}

      {sheet ? (
        <Sheet open={open} onClose={() => close()} label={label} title={label} side="center" width={420}>
          <div className="ssheet" role="listbox" aria-label={label}>
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`ssheet__opt${o.value === value ? ' is-on' : ''}`}
                onClick={() => pick(o.value)}
              >
                <span>{o.label}</span>
                {o.value === value ? <Check aria-hidden="true" /> : null}
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
