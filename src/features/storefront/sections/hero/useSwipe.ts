/**
 * Deslizar las carátulas con el dedo (o lápiz). Mientras el dedo está abajo, el contenido de la carátula
 * lo sigue 1:1 (escribiendo transform directo, sin estado de React); al soltar se proyecta la velocidad
 * (como el desplazamiento de iOS) para decidir si pasa a la siguiente o regresa a su lugar.
 * El desplazamiento vertical de la página sigue funcionando (touch-action: pan-y en el escenario).
 */
import { useRef, type MouseEvent, type PointerEvent } from 'react';

interface Targets {
  inner: HTMLElement | null;
  bg: HTMLElement | null;
}

interface Drag {
  id: number;
  x0: number;
  y0: number;
  dx: number;
  axis: 'x' | 'y' | null;
  samples: { x: number; t: number }[];
}

/** Proyección de Apple (Designing Fluid Interfaces): a dónde llegaría con esa velocidad (px/s). */
const project = (velocity: number, rate = 0.998) => ((velocity / 1000) * rate) / (1 - rate);

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function clear(el: HTMLElement | null, after = 0) {
  if (!el) return;
  const reset = () => {
    el.style.transition = '';
    el.style.transform = '';
    el.style.opacity = '';
  };
  if (after) window.setTimeout(reset, after);
  else reset();
}

export function useSwipe({
  enabled,
  targets,
  onDragChange,
  onSwipe,
}: {
  enabled: boolean;
  /** El contenido y el fondo de la carátula visible. */
  targets: () => Targets;
  onDragChange: (dragging: boolean) => void;
  /** 1 = siguiente, -1 = anterior. */
  onSwipe: (dir: 1 | -1) => void;
}) {
  const drag = useRef<Drag | null>(null);
  const justDragged = useRef(false);

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const follow = (dx: number, width: number) => {
    const { inner, bg } = targets();
    const p = Math.min(1, Math.abs(dx) / width);
    if (inner) {
      inner.style.transition = 'none';
      inner.style.transform = `translate3d(${dx}px, 0, 0)`;
      inner.style.opacity = String(1 - p * 0.55);
    }
    if (bg) {
      bg.style.transition = 'none';
      bg.style.transform = `translate3d(${dx * 0.16}px, 0, 0) scale(1.02)`;
    }
  };

  const end = (e: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.axis !== 'x') return;
    justDragged.current = true;
    window.setTimeout(() => (justDragged.current = false), 60);
    onDragChange(false);

    const width = e.currentTarget.clientWidth || 1;
    const { inner, bg } = targets();
    const recent = d.samples.filter((s) => s.t >= (d.samples[d.samples.length - 1]?.t ?? 0) - 100);
    const first = recent[0];
    const last = recent[recent.length - 1];
    const v = first && last && last.t > first.t ? ((last.x - first.x) / (last.t - first.t)) * 1000 : 0;
    const landing = d.dx + project(v);

    if (!cancelled && Math.abs(landing) > width * 0.3) {
      const dir: 1 | -1 = landing < 0 ? 1 : -1;
      if (reduced()) {
        clear(inner);
        clear(bg);
      } else if (inner) {
        // Sale con la velocidad del dedo hacia donde iba
        const to = dir === 1 ? -width * 0.42 : width * 0.42;
        const remaining = Math.abs(to - d.dx);
        const ms = Math.round(Math.min(420, Math.max(170, (remaining / Math.max(Math.abs(v), 700)) * 1000)));
        inner.style.transition = `transform ${ms}ms ${EASE}, opacity ${ms}ms linear`;
        inner.style.transform = `translate3d(${to}px, 0, 0)`;
        inner.style.opacity = '0';
        clear(inner, ms + 80);
        if (bg) {
          bg.style.transition = '';
          bg.style.transform = '';
        }
      }
      onSwipe(dir);
      return;
    }
    // No alcanzó: regresa rápido a su lugar
    if (inner) {
      inner.style.transition = `transform 280ms ${EASE}, opacity 280ms ${EASE}`;
      inner.style.transform = 'translate3d(0, 0, 0)';
      inner.style.opacity = '1';
      clear(inner, 320);
    }
    if (bg) {
      bg.style.transition = `transform 280ms ${EASE}`;
      bg.style.transform = '';
      clear(bg, 320);
    }
  };

  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (!enabled || e.pointerType === 'mouse' || !e.isPrimary) return;
      drag.current = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        dx: 0,
        axis: null,
        samples: [{ x: e.clientX, t: e.timeStamp }],
      };
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x0;
      const dy = e.clientY - d.y0;
      if (!d.axis) {
        // Unos píxeles de holgura antes de decidir el eje
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (d.axis === 'y') {
          drag.current = null;
          return;
        }
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* el puntero ya no existe: igual se sigue con los eventos que lleguen */
        }
        d.x0 = e.clientX; // sigue desde aquí, sin salto
        onDragChange(true);
      }
      d.dx = e.clientX - d.x0;
      d.samples.push({ x: e.clientX, t: e.timeStamp });
      if (d.samples.length > 12) d.samples.shift();
      follow(d.dx, e.currentTarget.clientWidth || 1);
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      end(e, false);
    },
    onPointerCancel(e: PointerEvent<HTMLElement>) {
      end(e, true);
    },
    /** Después de arrastrar no se «toca» lo que quedó bajo el dedo. */
    onClickCapture(e: MouseEvent<HTMLElement>) {
      if (justDragged.current) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
}
