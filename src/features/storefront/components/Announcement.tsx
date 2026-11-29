/**
 * Cinta de avisos: un aviso a la vez, entero y legible.
 *  - Cambia sola cada pocos segundos, con calma; se pausa con el mouse encima, con el foco dentro
 *    o con la pestaña oculta, y deja de rotar en cuanto la persona usa las flechas.
 *  - Con «reducir movimiento» no rota: las flechas recorren los avisos.
 */
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const EVERY_MS = 5200;

export function Announcement({ messages }: { messages: string[] }) {
  const list = messages.map((m) => m.trim()).filter(Boolean);
  const n = list.length;
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!auto || hold || n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') setIndex((i) => (i + 1) % n);
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [auto, hold, n]);

  if (!n) return null;
  const current = index % n;
  const step = (delta: number) => {
    setAuto(false);
    setIndex((current + delta + n) % n);
  };

  return (
    <div
      className="aviso"
      role="region"
      aria-roledescription="avisos"
      aria-label="Avisos de la tienda"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      {n > 1 ? (
        <button type="button" className="aviso__nav" aria-label="Aviso anterior" onClick={() => step(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
      ) : null}
      {/* Solo se anuncia cuando la persona cambia el aviso (rotando solo sería ruido para un lector) */}
      <p className="aviso__msg" aria-live={auto ? 'off' : 'polite'}>
        <span className="aviso__text" key={current}>
          <svg viewBox="0 0 20 20" className="aviso__spark" aria-hidden="true">
            <path d="M10 1Q10 10 19 10Q10 10 10 19Q10 10 1 10Q10 10 10 1Z" />
          </svg>
          {list[current]}
        </span>
      </p>
      {n > 1 ? (
        <button type="button" className="aviso__nav" aria-label="Aviso siguiente" onClick={() => step(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
