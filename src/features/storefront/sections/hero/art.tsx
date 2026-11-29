/**
 * Fondos propios de cada diseño de carátula, para cuando la dueña no subió foto ni video.
 *  - lila: auras suaves y los labios del logo en blanco.
 *  - noir: un bodegón de lujo (labial, esmalte y gloss) sobre un piso brillante, con su reflejo.
 *  - romance: pétalos lilas en las esquinas y los labios del logo como marca de agua.
 * Los degradados llevan un prefijo único (useId) para que dos carátulas iguales no choquen.
 */
import { useId } from 'react';
import type { SlideStyle } from '@/core/types';
import { estrella } from '@/shared/brand/estrella';

function useSvgIds() {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return {
    id: (name: string) => `pb${base}${name}`,
    url: (name: string) => `url(#pb${base}${name})`,
  };
}

export function SlideArt({ style }: { style: SlideStyle }) {
  if (style === 'noir') return <NoirStill />;
  if (style === 'romance') return <RomanceArt />;
  return <LilaArt />;
}

function LilaArt() {
  return (
    <span className="slide__art slide__art--lila" aria-hidden="true">
      <span className="slide__aura slide__aura--a" />
      <span className="slide__aura slide__aura--b" />
      <svg className="slide__lips" viewBox="440 -10 380 240">
        <use href="#pb-logo-labios" />
      </svg>
    </span>
  );
}

/** Bodegón noir: tres productos dibujados aquí (no las fotos de ejemplo, que traen su propio fondo). */
function NoirStill() {
  const { id, url } = useSvgIds();
  const ribs = Array.from({ length: 12 }, (_, i) => 190 + i * 14);
  return (
    <span className="slide__art slide__art--noir" aria-hidden="true">
      <svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMax meet" focusable="false">
        <defs>
          <linearGradient id={id('ciruela')} x1="0" x2="1">
            <stop offset="0" stopColor="#2a0a29" />
            <stop offset=".34" stopColor="#6c2f6c" />
            <stop offset=".56" stopColor="#9a5c96" />
            <stop offset="1" stopColor="#2e0c2d" />
          </linearGradient>
          <linearGradient id={id('oro')} x1="0" x2="1">
            <stop offset="0" stopColor="#9c7440" />
            <stop offset=".45" stopColor="#f6e4b6" />
            <stop offset=".62" stopColor="#e2c387" />
            <stop offset="1" stopColor="#8d6739" />
          </linearGradient>
          <linearGradient id={id('labio')} x1="0" x2="1">
            <stop offset="0" stopColor="#dcbcf3" />
            <stop offset=".5" stopColor="#b385dd" />
            <stop offset="1" stopColor="#8456bb" />
          </linearGradient>
          <linearGradient id={id('esmalte')} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e6d0f7" />
            <stop offset="1" stopColor="#9468cc" />
          </linearGradient>
          <linearGradient id={id('gloss')} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#efe3fb" />
            <stop offset="1" stopColor="#a99de9" />
          </linearGradient>
          <linearGradient id={id('vidrio')} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".72" />
            <stop offset=".24" stopColor="#fff" stopOpacity=".16" />
            <stop offset=".72" stopColor="#fff" stopOpacity=".05" />
            <stop offset="1" stopColor="#fff" stopOpacity=".42" />
          </linearGradient>
          <radialGradient id={id('halo')} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#c9a2e8" stopOpacity=".44" />
            <stop offset=".55" stopColor="#8b7cdb" stopOpacity=".12" />
            <stop offset="1" stopColor="#8b7cdb" stopOpacity="0" />
          </radialGradient>
          {/* Haz de luz: nace difuso arriba, brilla a media altura y se apaga en el piso */}
          <linearGradient id={id('cono')} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".3" stopColor="#f4e9fc" stopOpacity=".11" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id={id('niebla')} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
          <linearGradient id={id('horizonte')} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#f1e3fb" stopOpacity=".45" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id('fundido')} x1="0" x2="0" y1="600" y2="780" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity=".4" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id={id('reflejo')} maskUnits="userSpaceOnUse" x="0" y="600" width="1000" height="200">
            <rect x="0" y="600" width="1000" height="200" fill={url('fundido')} />
          </mask>
          <filter id={id('suave')} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <g id={id('productos')}>
            {/* Esmalte (izquierda) */}
            <g transform="translate(130 174) scale(.5)">
              <rect x="356" y="250" width="88" height="270" rx="14" fill={url('ciruela')} />
              <rect x="372" y="264" width="14" height="240" rx="7" fill="#fff" opacity=".22" />
              <rect x="340" y="510" width="120" height="30" rx="8" fill={url('oro')} />
              <rect x="296" y="532" width="208" height="320" rx="56" fill={url('esmalte')} />
              <rect x="296" y="532" width="208" height="320" rx="56" fill={url('vidrio')} />
              <rect x="316" y="560" width="22" height="260" rx="11" fill="#fff" opacity=".55" />
            </g>
            {/* Gloss (derecha) */}
            <g transform="translate(456 119.5) scale(.56)">
              <rect x="352" y="170" width="96" height="190" rx="18" fill={url('ciruela')} />
              <g stroke="#fff" strokeOpacity=".16" strokeWidth="3">
                {ribs.map((y) => (
                  <line key={y} x1="358" x2="442" y1={y} y2={y} />
                ))}
              </g>
              <rect x="346" y="350" width="108" height="24" rx="8" fill={url('oro')} />
              <rect
                x="338"
                y="368"
                width="124"
                height="490"
                rx="54"
                fill="#fff"
                opacity=".2"
                stroke="#fff"
                strokeOpacity=".5"
                strokeWidth="4"
              />
              <rect x="352" y="440" width="96" height="404" rx="44" fill={url('gloss')} />
              <rect x="352" y="380" width="96" height="470" rx="44" fill={url('vidrio')} />
              <rect x="362" y="400" width="14" height="420" rx="7" fill="#fff" opacity=".6" />
            </g>
            {/* Labial (al frente, el más alto) */}
            <g transform="translate(247 63) scale(.62)">
              <rect x="352" y="300" width="112" height="250" rx="10" fill={url('labio')} />
              <path d="M352 300V250q0-22 22-30l70-28q20-7 20 12v96Z" fill={url('labio')} />
              <path
                d="M368 255q0-14 14-20l52-21"
                stroke="#fff"
                strokeWidth="9"
                strokeLinecap="round"
                opacity=".45"
                fill="none"
              />
              <rect x="340" y="470" width="136" height="90" rx="8" fill={url('oro')} />
              <rect x="326" y="548" width="164" height="34" rx="10" fill={url('oro')} />
              <rect x="334" y="576" width="148" height="290" rx="18" fill={url('ciruela')} />
              <rect x="352" y="590" width="18" height="262" rx="9" fill="#fff" opacity=".28" />
            </g>
          </g>
        </defs>
        <path d="M420 40H580L880 600H120Z" fill={url('cono')} filter={url('niebla')} />
        <ellipse cx="500" cy="410" rx="350" ry="300" fill={url('halo')} />
        <ellipse cx="505" cy="606" rx="330" ry="24" fill="#000" opacity=".6" filter={url('suave')} />
        <use href={`#${id('productos')}`} />
        <g mask={url('reflejo')}>
          <use href={`#${id('productos')}`} transform="translate(0 1200) scale(1 -1)" />
        </g>
        <rect x="110" y="599" width="780" height="2" fill={url('horizonte')} />
        <g className="slide__sparks">
          <path d={estrella(572, 160, 16)} />
          <path d={estrella(746, 232, 10)} />
          <path d={estrella(262, 318, 8)} />
        </g>
      </svg>
    </span>
  );
}

/** Pétalo de rosa visto de lado: punta arriba, base redonda y un poco asimétrico. */
const PETAL = 'M0 -58C20 -44 36 -14 30 14C25 36 9 48 -4 46C-20 44 -32 28 -32 8C-32 -20 -18 -44 0 -58Z';
/** El brillo del borde que se curva. */
const PETAL_SHINE = 'M-6 -42C-18 -24 -22 -2 -16 20';

/** [x, y, escala, giro, tono (0 lila · 1 lavanda), desenfocado] dentro de un recuadro de 300 × 300. */
type Petal = [number, number, number, number, 0 | 1, boolean];

const CORNERS: Record<'tl' | 'tr' | 'bl' | 'br', Petal[]> = {
  tl: [
    [96, 92, 1.25, -38, 0, false],
    [196, 58, 0.7, 24, 1, true],
  ],
  tr: [
    [196, 96, 1.05, 32, 1, false],
    [108, 46, 0.55, -20, 0, true],
  ],
  bl: [
    [92, 212, 1.15, 148, 0, false],
    [196, 250, 0.6, 96, 1, true],
  ],
  br: [
    [204, 204, 1.35, -140, 0, false],
    [104, 248, 0.62, 170, 1, true],
  ],
};

function RomanceArt() {
  const { id, url } = useSvgIds();
  return (
    <span className="slide__art slide__art--romance" aria-hidden="true">
      <svg className="slide__watermark" viewBox="440 -10 380 240">
        <use href="#pb-logo-labios" />
      </svg>
      {(Object.keys(CORNERS) as (keyof typeof CORNERS)[]).map((corner) => (
        <svg key={corner} className={`slide__petals slide__petals--${corner}`} viewBox="0 0 300 300" focusable="false">
          <defs>
            <radialGradient id={id(`p0${corner}`)} cx="50%" cy="34%" r="72%">
              <stop offset="0" stopColor="#fdf8ff" />
              <stop offset=".55" stopColor="#e9d4f8" />
              <stop offset="1" stopColor="#c7a2e8" />
            </radialGradient>
            <radialGradient id={id(`p1${corner}`)} cx="50%" cy="34%" r="72%">
              <stop offset="0" stopColor="#f7f5ff" />
              <stop offset=".55" stopColor="#dcd5fb" />
              <stop offset="1" stopColor="#a99de9" />
            </radialGradient>
            <filter id={id(`blur${corner}`)} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          {CORNERS[corner].map(([x, y, s, r, tone, blurred], i) => (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
              opacity={blurred ? 0.5 : 0.85}
              filter={blurred ? url(`blur${corner}`) : undefined}
            >
              <path d={PETAL} fill={url(`p${tone}${corner}`)} />
              <path
                d={PETAL_SHINE}
                fill="none"
                stroke="#fff"
                strokeOpacity=".7"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      ))}
    </span>
  );
}
