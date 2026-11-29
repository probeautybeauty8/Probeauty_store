/**
 * Escena floral del inicio de sesión (SVG dibujado en código): rosas, flores y ramitas de lavanda
 * en lila, lavanda, ciruela y blanco, con siluetas de productos de belleza en vidrio esmerilado
 * entre las flores. Una composición horizontal (computadora) y otra vertical (celular).
 */
import type { CSSProperties, ReactNode } from 'react';

type Tone = 'lila' | 'lav' | 'ciruela' | 'blanco';

const TONES: Record<Tone, [string, string][]> = {
  lila: [
    ['#fdf8ff', '#d7b4ef'],
    ['#f4e5fd', '#c194e4'],
    ['#e7cdf8', '#9f6ccb'],
  ],
  lav: [
    ['#f6f4ff', '#c2b8f3'],
    ['#e9e5fd', '#a497e8'],
    ['#d7d0fa', '#8273d6'],
  ],
  ciruela: [
    ['#f4dcf0', '#b47bae'],
    ['#e6bde0', '#975492'],
    ['#d29dcb', '#6e2f6c'],
  ],
  blanco: [
    ['#ffffff', '#efe2fa'],
    ['#fdf9ff', '#e2ccf4'],
    ['#f5ebfd', '#cfa9ec'],
  ],
};

function Defs() {
  return (
    <defs>
      {Object.entries(TONES).flatMap(([tone, shades]) =>
        shades.map(([tip, base], i) => (
          <linearGradient key={`${tone}${i}`} id={`fl-${tone}-${i}`} x1=".5" y1="1" x2=".5" y2="0">
            <stop offset="0" stopColor={base} />
            <stop offset="1" stopColor={tip} />
          </linearGradient>
        )),
      )}
      <linearGradient id="fl-hoja" x1=".5" y1="1" x2=".5" y2="0">
        <stop offset="0" stopColor="#8ea68f" />
        <stop offset="1" stopColor="#c9d8c4" />
      </linearGradient>
      <linearGradient id="fl-hoja-b" x1=".5" y1="1" x2=".5" y2="0">
        <stop offset="0" stopColor="#a3a6c6" />
        <stop offset="1" stopColor="#d9dbef" />
      </linearGradient>
      <linearGradient id="fl-vidrio" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".82" />
        <stop offset=".55" stopColor="#ffffff" stopOpacity=".42" />
        <stop offset="1" stopColor="#ffffff" stopOpacity=".62" />
      </linearGradient>
      <radialGradient id="fl-fondo" cx="50%" cy="45%" r="75%">
        <stop offset="0" stopColor="#fdf9ff" />
        <stop offset=".55" stopColor="#f2e4fc" />
        <stop offset="1" stopColor="#e3cbf5" />
      </radialGradient>
      <filter id="fl-sombra" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#461646" floodOpacity=".16" />
      </filter>
      <filter id="fl-suave" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#461646" floodOpacity=".12" />
      </filter>
    </defs>
  );
}

/* ---------- Flores ---------- */
const petal = (R: number, W: number) => {
  const w = R * W;
  return `M0 0C${-0.62 * w} ${-0.06 * R} ${-0.78 * w} ${-0.7 * R} ${-0.34 * w} ${-0.95 * R}Q0 ${-1.06 * R} ${0.34 * w} ${-0.95 * R}C${0.78 * w} ${-0.7 * R} ${0.62 * w} ${-0.06 * R} 0 0Z`;
};

const ROSE_LAYERS = [
  { n: 6, r: 1, w: 0.95, off: 0, shade: 0 },
  { n: 6, r: 0.83, w: 0.92, off: 30, shade: 0 },
  { n: 5, r: 0.66, w: 0.9, off: 12, shade: 1 },
  { n: 5, r: 0.5, w: 0.88, off: 48, shade: 1 },
  { n: 4, r: 0.35, w: 0.92, off: 20, shade: 2 },
  { n: 3, r: 0.22, w: 1, off: 70, shade: 2 },
];

function Rose({ x, y, r, tone, rot = 0 }: { x: number; y: number; r: number; tone: Tone; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#fl-suave)">
      {ROSE_LAYERS.map((L, li) =>
        Array.from({ length: L.n }, (_, i) => (
          <path
            key={`${li}-${i}`}
            d={petal(r * L.r, L.w)}
            transform={`rotate(${L.off + (360 / L.n) * i})`}
            fill={`url(#fl-${tone}-${L.shade})`}
            stroke="#fff"
            strokeOpacity=".55"
            strokeWidth="1.2"
          />
        )),
      )}
      <circle r={r * 0.08} fill={`url(#fl-${tone}-2)`} />
      <path
        d={`M${-r * 0.05} 0a${r * 0.05} ${r * 0.05} 0 1 1 ${r * 0.1} 0a${r * 0.09} ${r * 0.09} 0 1 1 ${-r * 0.17} 0`}
        fill="none"
        stroke="#fff"
        strokeOpacity=".5"
        strokeWidth="1.2"
      />
    </g>
  );
}

function Blossom({ x, y, r, tone, rot = 0 }: { x: number; y: number; r: number; tone: Tone; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} filter="url(#fl-suave)">
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse
          key={i}
          cx="0"
          cy={-r * 0.55}
          rx={r * 0.42}
          ry={r * 0.56}
          transform={`rotate(${i * 72})`}
          fill={`url(#fl-${tone}-0)`}
          stroke="#fff"
          strokeOpacity=".6"
          strokeWidth="1"
        />
      ))}
      <circle r={r * 0.2} fill={`url(#fl-${tone}-2)`} />
      {Array.from({ length: 7 }, (_, i) => (
        <circle
          key={i}
          cx={Math.cos((i / 7) * Math.PI * 2) * r * 0.26}
          cy={Math.sin((i / 7) * Math.PI * 2) * r * 0.26}
          r={r * 0.05}
          fill="#fff"
          opacity=".85"
        />
      ))}
    </g>
  );
}

function Bud({ x, y, r, tone, rot = 0 }: { x: number; y: number; r: number; tone: Tone; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M0 ${r * 0.9}C${-r * 0.9} ${r * 0.3} ${-r * 0.7} ${-r} 0 ${-r * 1.2}C${r * 0.7} ${-r} ${r * 0.9} ${r * 0.3} 0 ${r * 0.9}Z`}
        fill={`url(#fl-${tone}-1)`}
      />
      <path
        d={`M0 ${r * 0.95}C${-r * 0.7} ${r * 0.6} ${-r * 0.75} ${-r * 0.1} ${-r * 0.35} ${-r * 0.2}C${-r * 0.2} ${r * 0.2} 0 ${r * 0.5} 0 ${r * 0.95}Z`}
        fill="url(#fl-hoja)"
      />
      <path
        d={`M0 ${r * 0.95}C${r * 0.7} ${r * 0.6} ${r * 0.75} ${-r * 0.1} ${r * 0.35} ${-r * 0.2}C${r * 0.2} ${r * 0.2} 0 ${r * 0.5} 0 ${r * 0.95}Z`}
        fill="url(#fl-hoja)"
      />
    </g>
  );
}

function Leaf({
  x,
  y,
  l,
  w,
  rot,
  alt = false,
}: {
  x: number;
  y: number;
  l: number;
  w: number;
  rot: number;
  alt?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M0 0C${w * 0.75} ${-l * 0.25} ${w * 0.62} ${-l * 0.78} 0 ${-l}C${-w * 0.62} ${-l * 0.78} ${-w * 0.75} ${-l * 0.25} 0 0Z`}
        fill={alt ? 'url(#fl-hoja-b)' : 'url(#fl-hoja)'}
      />
      <path
        d={`M0 0Q${w * 0.06} ${-l * 0.5} 0 ${-l * 0.94}`}
        fill="none"
        stroke="#fff"
        strokeOpacity=".45"
        strokeWidth="1.4"
      />
    </g>
  );
}

function Lavender({ x, y, len, rot }: { x: number; y: number; len: number; rot: number }) {
  const buds = Array.from({ length: 16 }, (_, i) => {
    const t = 0.42 + (i / 16) * 0.58;
    const side = i % 2 ? 1 : -1;
    return { y: -len * t, x: side * (4 + (1 - t) * 5), rot: side * 28, big: 1 - t * 0.45, i };
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M0 0Q${len * 0.06} ${-len * 0.5} 0 ${-len}`}
        fill="none"
        stroke="#9fb09c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {buds.map((b) => (
        <ellipse
          key={b.i}
          cx={b.x}
          cy={b.y}
          rx={5.5 * b.big + 2}
          ry={9 * b.big + 3}
          transform={`rotate(${b.rot} ${b.x} ${b.y})`}
          fill={b.i % 3 === 0 ? '#c6bdf5' : b.i % 3 === 1 ? '#a497e8' : '#8b7cdb'}
        />
      ))}
    </g>
  );
}

/* ---------- Siluetas de productos (vidrio esmerilado) ---------- */
const glass = { fill: 'url(#fl-vidrio)', stroke: '#ffffff', strokeOpacity: 0.95, strokeWidth: 2.2 } as const;

function Product({
  x,
  y,
  s = 1,
  rot = 0,
  children,
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  children: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#fl-sombra)">
      {children}
    </g>
  );
}

const Lipstick = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <rect x="-27" y="-112" width="54" height="112" rx="8" {...glass} />
    <rect x="-31" y="-126" width="62" height="16" rx="5" {...glass} />
    <rect x="-22" y="-168" width="44" height="44" rx="4" {...glass} />
    <path d="M-19 -168V-206q0-9 9-12l25-10q8-3 8 6v50Z" {...glass} />
    <path d="M-17 -100v84" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
  </Product>
);

const Perfume = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <rect x="-66" y="-150" width="132" height="150" rx="30" {...glass} />
    <rect x="-16" y="-176" width="32" height="28" rx="4" {...glass} />
    <rect x="-38" y="-236" width="76" height="62" rx="14" {...glass} />
    <path d="M-44 -132v108" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".7" />
    <ellipse cx="0" cy="-76" rx="34" ry="22" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2" />
  </Product>
);

const Compact = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <circle cx="0" cy="-62" r="62" {...glass} />
    <circle cx="0" cy="-62" r="46" fill="#fff" fillOpacity=".35" stroke="#fff" strokeWidth="2" />
    <path
      d="M-30 -86a40 40 0 0 1 34 -12"
      stroke="#fff"
      strokeWidth="6"
      strokeLinecap="round"
      fill="none"
      opacity=".85"
    />
    <rect x="-14" y="-130" width="28" height="12" rx="5" {...glass} />
  </Product>
);

const Polish = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <rect x="-48" y="-96" width="96" height="96" rx="24" {...glass} />
    <rect x="-18" y="-108" width="36" height="14" rx="4" {...glass} />
    <rect x="-21" y="-196" width="42" height="90" rx="8" {...glass} />
    <path d="M-30 -80v58" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
  </Product>
);

const Mascara = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <rect x="-17" y="-220" width="34" height="220" rx="17" {...glass} />
    <rect x="-18" y="-150" width="36" height="12" {...glass} />
    <path d="M-7 -200v170" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
  </Product>
);

const Brush = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <rect x="-8" y="-150" width="16" height="150" rx="8" {...glass} />
    <rect x="-12" y="-194" width="24" height="46" rx="5" {...glass} />
    <path d="M-12 -194C-40 -220 -40 -270 0 -292C40 -270 40 -220 12 -194Z" {...glass} />
  </Product>
);

const Gloss = (p: { x: number; y: number; s?: number; rot?: number }) => (
  <Product {...p}>
    <rect x="-22" y="-172" width="44" height="172" rx="22" {...glass} />
    <rect x="-17" y="-254" width="34" height="86" rx="7" {...glass} />
    <path d="M-10 -150v120" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
  </Product>
);

/* ---------- Pétalos que flotan ---------- */
function Petals({ list }: { list: [number, number, number, Tone][] }) {
  return (
    <g className="flora__petals">
      {list.map(([x, y, rot, tone], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g
            className="flora__petal"
            style={{ '--d': `${(i % 5) * -2.4}s`, '--t': `${13 + (i % 4) * 3}s` } as CSSProperties}
          >
            <path
              d={petal(18, 0.9)}
              transform={`rotate(${rot})`}
              fill={`url(#fl-${tone}-0)`}
              stroke="#fff"
              strokeOpacity=".6"
            />
          </g>
        </g>
      ))}
    </g>
  );
}

/* ---------- Composiciones ---------- */
function Wide() {
  return (
    <svg className="flora__svg flora__svg--wide" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <rect width="1440" height="900" fill="url(#fl-fondo)" />
      {/* Arriba a la izquierda */}
      <Lavender x={18} y={470} len={300} rot={28} />
      <Lavender x={420} y={-10} len={230} rot={160} />
      <Leaf x={150} y={150} l={190} w={70} rot={120} />
      <Leaf x={150} y={150} l={170} w={60} rot={200} alt />
      <Leaf x={300} y={80} l={150} w={56} rot={70} />
      <Leaf x={250} y={260} l={140} w={52} rot={150} />
      <Compact x={395} y={330} s={0.95} rot={-8} />
      <Brush x={60} y={520} s={1.05} rot={-24} />
      <Rose x={115} y={128} r={104} tone="lila" rot={10} />
      <Rose x={300} y={70} r={72} tone="lav" rot={40} />
      <Rose x={250} y={258} r={62} tone="ciruela" rot={18} />
      <Blossom x={60} y={308} r={42} tone="blanco" rot={12} />
      <Bud x={360} y={196} r={22} tone="lila" rot={40} />
      {/* Arriba a la derecha */}
      <Leaf x={1335} y={95} l={150} w={56} rot={-120} />
      <Leaf x={1335} y={95} l={130} w={50} rot={160} alt />
      <Mascara x={1410} y={380} s={1} rot={18} />
      <Rose x={1340} y={92} r={74} tone="lav" rot={5} />
      <Blossom x={1228} y={58} r={36} tone="lila" />
      <Lavender x={1440} y={10} len={200} rot={-150} />
      {/* Abajo a la derecha */}
      <Lavender x={1440} y={900} len={300} rot={-38} />
      <Leaf x={1300} y={790} l={210} w={76} rot={-60} />
      <Leaf x={1300} y={790} l={190} w={70} rot={-140} alt />
      <Leaf x={1160} y={850} l={150} w={56} rot={-100} />
      <Leaf x={1240} y={660} l={140} w={50} rot={-20} />
      <Perfume x={1040} y={880} s={1.05} rot={-6} />
      <Lipstick x={1190} y={600} s={1} rot={12} />
      <Polish x={1410} y={600} s={0.95} rot={-8} />
      <Rose x={1312} y={792} r={118} tone="lila" rot={-12} />
      <Rose x={1150} y={862} r={80} tone="lav" rot={30} />
      <Rose x={1236} y={662} r={62} tone="ciruela" rot={8} />
      <Rose x={1424} y={690} r={50} tone="blanco" rot={22} />
      <Blossom x={1060} y={720} r={34} tone="lila" rot={20} />
      <Bud x={1110} y={760} r={20} tone="lav" rot={-30} />
      {/* Abajo a la izquierda */}
      <Leaf x={90} y={830} l={150} w={56} rot={60} />
      <Leaf x={90} y={830} l={130} w={50} rot={-10} alt />
      <Gloss x={250} y={900} s={1} rot={-14} />
      <Rose x={92} y={832} r={74} tone="lav" rot={-20} />
      <Blossom x={200} y={760} r={36} tone="blanco" />
      <Petals
        list={[
          [520, 120, 30, 'lila'],
          [610, 790, -40, 'lav'],
          [930, 90, 60, 'blanco'],
          [1010, 300, 10, 'lila'],
          [470, 600, -20, 'ciruela'],
          [880, 830, 70, 'lila'],
          [1150, 420, -60, 'lav'],
          [330, 430, 40, 'blanco'],
        ]}
      />
    </svg>
  );
}

function Tall() {
  return (
    <svg className="flora__svg flora__svg--tall" viewBox="0 0 600 1000" preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="1000" fill="url(#fl-fondo)" />
      {/* Arriba */}
      <Lavender x={600} y={-10} len={200} rot={-148} />
      <Leaf x={110} y={100} l={150} w={56} rot={140} />
      <Leaf x={110} y={100} l={140} w={52} rot={70} alt />
      <Leaf x={250} y={60} l={120} w={46} rot={110} />
      <Compact x={360} y={200} s={0.8} rot={-8} />
      <Lipstick x={520} y={250} s={0.78} rot={14} />
      <Rose x={86} y={92} r={92} tone="lila" rot={14} />
      <Rose x={238} y={48} r={62} tone="lav" rot={30} />
      <Rose x={208} y={190} r={52} tone="ciruela" rot={10} />
      <Blossom x={40} y={250} r={34} tone="blanco" />
      <Bud x={300} y={120} r={18} tone="lila" rot={30} />
      {/* Abajo */}
      <Lavender x={0} y={1010} len={230} rot={38} />
      <Leaf x={500} y={900} l={170} w={60} rot={-60} />
      <Leaf x={500} y={900} l={150} w={56} rot={-150} alt />
      <Leaf x={370} y={960} l={130} w={50} rot={-100} />
      <Perfume x={250} y={990} s={0.82} rot={-6} />
      <Polish x={120} y={985} s={0.72} rot={8} />
      <Mascara x={585} y={790} s={0.8} rot={16} />
      <Rose x={512} y={902} r={100} tone="lila" rot={-10} />
      <Rose x={372} y={962} r={68} tone="lav" rot={26} />
      <Rose x={448} y={782} r={54} tone="ciruela" rot={4} />
      <Blossom x={584} y={720} r={32} tone="blanco" rot={10} />
      <Petals
        list={[
          [80, 380, 30, 'lila'],
          [520, 420, -40, 'lav'],
          [60, 640, 60, 'blanco'],
          [540, 600, 10, 'lila'],
        ]}
      />
    </svg>
  );
}

export function FloralScene() {
  return (
    <div className="flora" aria-hidden="true">
      <svg className="flora__defs" width="0" height="0" focusable="false">
        <Defs />
      </svg>
      <Wide />
      <Tall />
    </div>
  );
}
