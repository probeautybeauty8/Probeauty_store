/**
 * Hoja de vidrio (ficha de producto, bolsa, editores del panel).
 *  - Computadora: panel a la derecha («right») o ventana centrada («center»).
 *  - Celular: hoja desde abajo que se cierra arrastrándola; sigue al dedo 1:1 y, al soltar,
 *    decide por la distancia o la velocidad. Entra y sale por el mismo camino.
 *  - Esc cierra, el foco queda dentro y vuelve al botón que la abrió.
 */
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: 'right' | 'center';
  /** «glass»: vidrio claro casi opaco (por defecto). «liquid»: vidrio líquido transparente (ficha de producto). */
  material?: 'glass' | 'liquid';
  title?: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** Ancho máximo en computadora. */
  width?: number;
  children: ReactNode;
}

const EXIT_MS = 340;

/*
 * Bloqueo del desplazamiento compartido por todas las hojas. Antes cada hoja guardaba el estado anterior
 * y lo restauraba al cerrarse: con dos abiertas (el editor y «¿Salir sin guardar?») que se cerraban en otro
 * orden, la última restauraba «bloqueado» y el panel se quedaba trabado hasta recargar. Ahora la página se
 * desbloquea solo cuando se cierra la última hoja abierta. La pila dice cuál está encima (Esc y Tab son suyos).
 */
let locks = 0;
const stack: object[] = [];

function lockScroll(): void {
  if (locks++ === 0) document.documentElement.style.overflow = 'hidden';
}

function unlockScroll(): void {
  locks = Math.max(0, locks - 1);
  if (locks === 0) document.documentElement.style.overflow = '';
}

export function Sheet({
  open,
  onClose,
  label,
  side = 'right',
  material = 'glass',
  title,
  footer,
  className = '',
  width,
  children,
}: Props) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const drag = useRef<{ y: number; t: number; dy: number; v: number; id: number } | null>(null);
  // La última onClose, sin volver a montar el efecto de abajo. Quien usa la hoja suele pasar una función
  // nueva en cada render (onClose={() => …}); si el efecto dependiera de ella, cada tecla lo limpiaría y
  // devolvería el foco al botón que abrió la hoja: el campo perdería el foco y el teclado del celular se cerraría.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Montar → mostrar en el siguiente cuadro; ocultar → desmontar al terminar la salida
  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(raf);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  // Bloquear el scroll de la página, Esc para cerrar y foco dentro
  useEffect(() => {
    if (!mounted) return;
    const me = {};
    stack.push(me);
    lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return; // solo la hoja de encima responde
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      const at = stack.indexOf(me);
      if (at >= 0) stack.splice(at, 1);
      unlockScroll();
      document.removeEventListener('keydown', onKey);
      returnFocus.current?.focus?.();
    };
  }, [mounted]);

  useEffect(() => {
    if (shown) panel.current?.focus({ preventScroll: true });
  }, [shown]);

  if (!mounted) return null;

  /* Arrastrar para cerrar (solo en celular, desde la manija o el encabezado) */
  const onPointerDown = (e: PointerEvent) => {
    if (innerWidth >= 760 || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a, input, textarea, select')) return;
    drag.current = { y: e.clientY, t: performance.now(), dy: 0, v: 0, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    panel.current?.classList.add('is-dragging');
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !panel.current) return;
    const now = performance.now();
    const raw = e.clientY - d.y;
    d.v = (raw - d.dy) / Math.max(1, now - d.t);
    d.t = now;
    d.dy = raw;
    // Hacia arriba resiste (banda elástica); hacia abajo sigue al dedo
    const y = raw >= 0 ? raw : -((-raw * 0.55 * 300) / (300 + 0.55 * -raw));
    panel.current.style.transform = `translateY(${y}px)`;
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !panel.current) return;
    drag.current = null;
    panel.current.classList.remove('is-dragging');
    panel.current.style.transform = '';
    if (d.dy > 120 || d.v > 0.7) onClose();
  };

  return createPortal(
    <div
      className={`sheet sheet--${side} sheet--${material}${shown ? ' is-open' : ''} ${className}`}
      role="presentation"
    >
      <div className="sheet__backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        className={`sheet__panel ${material === 'liquid' ? 'liquid' : 'glass glass-strong'}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={width ? { maxWidth: width } : undefined}
      >
        <div
          className="sheet__head"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className="sheet__grip" aria-hidden="true" />
          {title ? <div className="sheet__title">{title}</div> : <span />}
          <button type="button" className="icon-btn sheet__close" onClick={onClose} aria-label="Cerrar">
            <X />
          </button>
        </div>
        <div className="sheet__body">{children}</div>
        {footer ? <div className="sheet__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
