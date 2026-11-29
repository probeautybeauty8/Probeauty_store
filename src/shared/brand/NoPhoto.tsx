/** Marcador cuando no hay foto: los labios del logo sobre lila. */
/** Marcador cuando el producto no tiene foto: los labios del logo sobre lila. */
export function NoPhoto({ className = '' }: { className?: string }) {
  return (
    <span className={`nophoto ${className}`} aria-hidden="true">
      <svg viewBox="440 0 360 220">
        <use href="#pb-logo-labios" />
      </svg>
    </span>
  );
}
