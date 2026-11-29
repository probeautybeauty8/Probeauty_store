/**
 * Cargador de Pro Beauty: un labial que sube girando de su estuche, brilla arriba y vuelve a guardarse.
 * Sin ids en el SVG (el recorte es un <svg> anidado), así que pueden convivir varios en la página.
 * Se puede pintar sin JavaScript (Astro lo deja en el HTML) y aparece con un pequeño retraso para no
 * parpadear cuando la carga es rápida. Con «reducir movimiento» solo respira.
 */
export function LipstickLoader({
  label = 'Cargando…',
  size = 'md',
  row = false,
}: {
  label?: string;
  size?: 'sm' | 'md';
  /** Labial y texto en una fila (cápsula flotante); si no, el texto va debajo. */
  row?: boolean;
}) {
  return (
    <span className={`lipload lipload--${size}${row ? ' lipload--row' : ''}`} role="status">
      <svg className="lipload__art" viewBox="0 0 60 100" aria-hidden="true">
        <ellipse className="lipload__shadow" cx="30" cy="97" rx="15" ry="2.4" />
        {/* La barra vive en su propia ventana: lo que baja de la boca del estuche no se ve */}
        <svg x="0" y="0" width="60" height="60" overflow="hidden">
          <g className="lipload__stick">
            <rect className="lipload__sleeve" x="20" y="33" width="20" height="27" rx="1.6" />
            <rect className="lipload__twist" x="22.5" y="34" width="2.6" height="25" rx="1.3" />
            <path className="lipload__bullet" d="M21.5 36V17q0-2.6 2.5-3.6L36 8.4q2.5-1 2.5 1.6V36Z" />
            <path className="lipload__gloss" d="M24.6 33V18.2q0-1.6 1.6-2.3" />
          </g>
        </svg>
        <rect className="lipload__collar" x="15" y="54" width="30" height="6.5" rx="2.2" />
        <rect className="lipload__case" x="17" y="59" width="26" height="36" rx="4.5" />
        <rect className="lipload__case-shine" x="20.5" y="62" width="3" height="29" rx="1.5" />
        <path className="lipload__spark" d="M48 1l1.8 5.4 5.4 1.8-5.4 1.8L48 15.4l-1.8-5.4-5.4-1.8 5.4-1.8Z" />
      </svg>
      {label ? <span className="lipload__label">{label}</span> : <span className="sr-only">Cargando</span>}
    </span>
  );
}
