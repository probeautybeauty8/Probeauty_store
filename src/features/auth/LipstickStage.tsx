/**
 * Escena del inicio de sesión en el celular: un labial grande sube girando de su estuche y su color pinta
 * la pantalla de ciruela (la inundación nace de la punta). Después la barra sube un poco más con cada campo
 * lleno (`lift` 0 → 2) y se guarda al entrar (`lift` «out»). Solo se ve en pantallas angostas (login.css).
 * Un solo labial por página: los ids de los degradados son fijos.
 */
export type Lift = 0 | 1 | 2 | 'out';

const SPARKS = [
  { x: 94, y: 14, s: 1 },
  { x: 20, y: 46, s: 0.7 },
  { x: 104, y: 62, s: 0.55 },
];

export function LipstickStage({ lift }: { lift: Lift }) {
  return (
    <div className="lstage" data-lift={lift} aria-hidden="true">
      <div className="lstage__flood" />
      <svg className="lstage__art" viewBox="0 0 120 222">
        <defs>
          <linearGradient id="lstage-estuche" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#7d4aa8" />
            <stop offset="0.28" stopColor="#d3b0ee" />
            <stop offset="0.46" stopColor="#bd90e2" />
            <stop offset="1" stopColor="#5a2259" />
          </linearGradient>
          <linearGradient id="lstage-aro" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b98ae0" />
            <stop offset="0.3" stopColor="#f5ecfc" />
            <stop offset="1" stopColor="#935dc3" />
          </linearGradient>
          <linearGradient id="lstage-funda" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#d9c4ec" />
            <stop offset="0.35" stopColor="#ffffff" />
            <stop offset="1" stopColor="#c7a6e6" />
          </linearGradient>
          <linearGradient id="lstage-barra" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#f48fb1" />
            <stop offset="0.42" stopColor="#d95b80" />
            <stop offset="1" stopColor="#9c2a55" />
          </linearGradient>
        </defs>
        <ellipse className="lstage__shadow" cx="60" cy="214" rx="34" ry="5" />
        {/* Ventana sobre la boca del estuche: lo que baja de ahí no se ve */}
        <svg x="0" y="0" width="120" height="122" overflow="hidden">
          <g className="lstage__rise">
            <g className="lstage__lift">
              <rect x="36" y="70" width="48" height="56" rx="3" fill="url(#lstage-funda)" />
              <rect className="lstage__twist" x="42" y="72" width="6" height="52" rx="3" />
              <path d="M40 78V40q0-5.4 5-7.4L76 20.4q6-2.4 6 3.6V78Z" fill="url(#lstage-barra)" />
              <path className="lstage__gloss" d="M47 72V42.5q0-3.4 3.2-4.8" />
            </g>
          </g>
        </svg>
        <rect x="30" y="114" width="60" height="12" rx="4" fill="url(#lstage-aro)" />
        <rect x="34" y="124" width="52" height="86" rx="9" fill="url(#lstage-estuche)" />
        <rect className="lstage__shine" x="41" y="131" width="5" height="72" rx="2.5" />
        {/* El grupo coloca cada destello; la animación (CSS) gira y escala el trazo de adentro */}
        {SPARKS.map((sp, i) => (
          <g key={i} transform={`translate(${sp.x} ${sp.y}) scale(${sp.s})`}>
            <path
              className="lstage__spark"
              style={{ animationDelay: `${i * 0.18}s` }}
              d="M0-10C.8-3.4 3.4-.8 10 0 3.4.8.8 3.4 0 10-.8 3.4-3.4.8-10 0-3.4-.8-.8-3.4 0-10Z"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
