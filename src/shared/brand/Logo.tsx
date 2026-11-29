/**
 * Logo de Pro Beauty. Sin logo propio: el trazo vectorizado del original, animado con CSS
 * (los trazos están en el HTML una sola vez: LogoSprite.astro). Con logo propio (Configuración):
 * la foto de la dueña, sin animación.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { estrella } from '@/shared/brand/estrella';
import { LOGO_PARTES, LOGO_VIEWBOX } from '@/shared/brand/logo-meta';
import { MediaImg } from '@/shared/ui/Media';

interface Props {
  /** «load»: se anima al aparecer la página. «view»: al entrar en pantalla (pie). */
  animate?: 'load' | 'view' | false;
  /** Logo subido por la dueña: si existe, se muestra la imagen sin animar. */
  logoUrl?: string;
  className?: string;
  label?: string;
}

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export function Logo({ animate = false, logoUrl = '', className, label = 'Pro Beauty' }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [phase, setPhase] = useState<'idle' | 'armed' | 'playing'>(animate === 'load' ? 'playing' : 'idle');

  useEffect(() => {
    if (animate !== 'view' || logoUrl) return;
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Se anima cada vez que entra en pantalla (y se prepara al salir del todo). Antes se quedaba quieto si, al
    // cargar, el pie ya estaba cerca de arriba (la tienda aún no había cargado sus productos) y nunca se animaba.
    setPhase('armed');
    const io = new IntersectionObserver(
      (entries) => {
        const last = entries[entries.length - 1];
        if (!last) return;
        if (last.intersectionRatio >= 0.35) setPhase('playing');
        else if (last.intersectionRatio === 0) setPhase('armed');
      },
      { threshold: [0, 0.35] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [animate, logoUrl]);

  if (logoUrl) return <MediaImg src={logoUrl} alt={label} className={cx('logo logo--img', className)} eager />;

  return (
    <svg
      ref={ref}
      viewBox={LOGO_VIEWBOX}
      className={cx(
        'logo logo--svg',
        animate && 'logo--anim',
        phase === 'armed' && 'is-armed',
        phase === 'playing' && 'is-playing',
        className,
      )}
      role="img"
      aria-label={label}
    >
      {LOGO_PARTES.map((id, i) => (
        <use
          key={id}
          href={`#pb-logo-${id}`}
          className={`logo__p logo__p--${id}`}
          style={{ '--i': i } as CSSProperties}
        />
      ))}
      {animate && (
        <>
          <g clipPath="url(#pb-logo-clip)" aria-hidden="true">
            <g transform="skewX(-18)">
              <rect className="logo__brillo" x="-420" y="-40" width="260" height="640" fill="url(#pb-logo-luz)" />
            </g>
          </g>
          <g aria-hidden="true">
            <path className="logo__chispa" d={estrella(818, 34, 30)} style={{ '--j': 0 } as CSSProperties} />
            <path
              className="logo__chispa logo__chispa--b"
              d={estrella(752, 10, 15)}
              style={{ '--j': 1 } as CSSProperties}
            />
            <path className="logo__chispa" d={estrella(446, 190, 13)} style={{ '--j': 2 } as CSSProperties} />
          </g>
        </>
      )}
    </svg>
  );
}
