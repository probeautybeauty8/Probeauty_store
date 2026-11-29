/**
 * Portada: carátulas que pasan solas, cada una con su diseño y su tipografía (lila editorial, negro
 * elegante y romance). Indicador de tiempo al estilo iOS (la píldora se llena), botón de pausa, teclado
 * (← →) y deslizamiento con el dedo. Se detiene con el mouse encima, con el foco del teclado dentro,
 * con la pestaña oculta, fuera de la pantalla y mientras se ve la bienvenida del logo.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { isSoldOut } from '@/core/cart';
import { STORE_NAME, STORE_TAGLINE } from '@/core/config';
import { fillContacts, plainText } from '@/core/format';
import type { Contacts, Product, SiteSections, Slide, SlideTarget } from '@/core/types';
import { greetingMessage, waLink } from '@/core/whatsapp';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { Emph } from '@/shared/ui/Emph';
import { SlideArt } from '@/features/storefront/sections/hero/art';
import { Shelf } from '@/features/storefront/sections/hero/Shelf';
import { SlideMedia } from '@/features/storefront/sections/hero/SlideMedia';
import { useAutoplay } from '@/features/storefront/sections/hero/useAutoplay';
import { useSwipe } from '@/features/storefront/sections/hero/useSwipe';

/** Tiempo que se queda cada carátula. */
const SLIDE_MS = 6500;

/** Favoritos de la vitrina: los marcados como Favorito; si no hay, los más nuevos. */
export function pickFeatured(products: Product[], n: number): Product[] {
  const fav = products.filter((p) => p.isFeatured && !isSoldOut(p));
  const rest = products.filter((p) => !p.isFeatured && !isSoldOut(p));
  return [...fav, ...rest].slice(0, n);
}

type Dir = 'none' | 'next' | 'prev';

interface Nav {
  index: number;
  /** La carátula que se está yendo (-1 = ninguna). */
  leaving: number;
  dir: Dir;
}

/** Variables CSS en línea (orden de entrada, distancia y desenfoque de cada pieza). */
const vars = (v: Record<string, string | number>) => v as CSSProperties;

const hasMedia = (s: Slide) => s.media.type !== 'none' && !!s.media.url;

/** Fondos oscuros llevan controles claros: noir, o lila con foto (lleva velo ciruela). */
const isDark = (s: Slide) => s.style === 'noir' || (s.style === 'lila' && hasMedia(s));

/** ¿Ya se fue la bienvenida del logo? (index.astro la quita sola; con logo propio nunca aparece.) */
function useIntroGone(): boolean {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!document.getElementById('pb-intro')) {
      setGone(true);
      return;
    }
    const mo = new MutationObserver(() => {
      if (!document.getElementById('pb-intro')) {
        setGone(true);
        mo.disconnect();
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return gone;
}

export function Hero({
  s,
  products,
  contacts,
  loading,
}: {
  s: SiteSections['inicio'];
  products: Product[];
  contacts: Contacts;
  loading: boolean;
}) {
  const slides = s.slides;
  const n = slides.length;
  const featured = pickFeatured(products, 3);
  const wa = waLink(contacts.whatsapp, greetingMessage());

  const [nav, setNav] = useState<Nav>({ index: 0, leaving: -1, dir: 'none' });
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyFocus, setKeyFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState('');
  /** Carátulas cuyo fondo ya se puede cargar (la visible y sus vecinas). */
  const [near, setNear] = useState<Set<number>>(() => new Set([0, 1, n - 1]));
  const introGone = useIntroGone();

  const rootRef = useRef<HTMLElement>(null);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const userNav = useRef(false);

  const index = nav.index < n ? nav.index : 0;

  const goTo = (target: number, dir: Exclude<Dir, 'none'>) =>
    setNav((cur) => {
      const t = ((target % n) + n) % n;
      return t === cur.index ? cur : { index: t, leaving: cur.index, dir };
    });

  const step = (delta: 1 | -1) =>
    setNav((cur) => {
      const t = (((cur.index + delta) % n) + n) % n;
      return t === cur.index ? cur : { index: t, leaving: cur.index, dir: delta === 1 ? 'next' : 'prev' };
    });

  const userStep = (delta: 1 | -1) => {
    userNav.current = true;
    step(delta);
  };

  // Lectores de pantalla: se anuncia solo cuando la persona cambia de carátula (no al rotar solas)
  useEffect(() => {
    if (!userNav.current) return;
    userNav.current = false;
    setAnnounce(`Carátula ${index + 1} de ${n}: ${plainText(slides[index]?.title ?? '')}`);
  }, [index, n, slides]);

  // Precarga el fondo de la visible y de sus vecinas
  useEffect(() => {
    setNear((prev) => {
      const want = [index, (index + 1) % n, (index - 1 + n) % n];
      if (want.every((i) => prev.has(i))) return prev;
      const next = new Set(prev);
      want.forEach((i) => next.add(i));
      return next;
    });
  }, [index, n]);

  // Pausas automáticas: pestaña oculta y portada fuera de la pantalla
  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === 'hidden');
    onVis();
    document.addEventListener('visibilitychange', onVis);
    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([entry]) => setOffscreen(!(entry?.isIntersecting ?? true)), { threshold: 0.2 });
      io.observe(el);
    }
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      io?.disconnect();
    };
  }, [loading]);

  const paused = userPaused || hovered || keyFocus || hidden || offscreen || dragging || !introGone || loading || n < 2;

  const fillRef = useAutoplay({
    index,
    count: loading ? 0 : n,
    paused,
    duration: SLIDE_MS,
    onDone: () => step(1),
  });

  const swipe = useSwipe({
    enabled: n > 1 && !loading,
    targets: () => ({ inner: innerRefs.current[index] ?? null, bg: bgRefs.current[index] ?? null }),
    onDragChange: setDragging,
    onSwipe: (dir) => userStep(dir),
  });

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (n < 2) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      userStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      userStep(-1);
    }
  };

  // Solo el foco del teclado pausa (un clic en un punto no debe dejarla detenida)
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).matches?.(':focus-visible')) setKeyFocus(true);
  };
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyFocus(false);
  };

  const jump = (i: number) => {
    if (i === index) return;
    userNav.current = true;
    goTo(i, i > index ? 'next' : 'prev');
  };

  if (loading) return <HeroSkeleton shelfTitle={s.shelfTitle} />;

  const dark = isDark(slides[index]!);

  return (
    <section
      id="inicio"
      ref={rootRef}
      className={`hero${nav.dir !== 'none' ? ' has-moved' : ''}`}
      data-section="inicio"
      aria-roledescription="carrusel"
      aria-label="Portada"
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <h1 className="sr-only">
        {STORE_NAME} · {STORE_TAGLINE}
      </h1>
      <div
        className="hero__frame"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      >
        <div
          className={`hero__stage${dragging ? ' is-dragging' : ''}`}
          onPointerDown={swipe.onPointerDown}
          onPointerMove={swipe.onPointerMove}
          onPointerUp={swipe.onPointerUp}
          onPointerCancel={swipe.onPointerCancel}
          onClickCapture={swipe.onClickCapture}
        >
          {slides.map((slide, i) => (
            <SlideView
              key={i}
              slide={slide}
              i={i}
              n={n}
              state={i === index ? 'active' : i === nav.leaving ? 'leaving' : 'idle'}
              dir={nav.dir}
              loadMedia={near.has(i)}
              featured={featured}
              shelfTitle={s.shelfTitle}
              contacts={contacts}
              wa={wa}
              innerRef={(el) => {
                innerRefs.current[i] = el;
              }}
              bgRef={(el) => {
                bgRefs.current[i] = el;
              }}
            />
          ))}
        </div>

        {n > 1 ? (
          <div className={`hero__controls${dark ? ' is-dark' : ''}`}>
            <div className="hero__dots">
              {slides.map((slide, i) => (
                <button
                  key={i}
                  type="button"
                  className={`hero__dot${i === index ? ' is-on' : ''}`}
                  aria-label={`Ir a la carátula ${i + 1}: ${plainText(slide.title)}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => jump(i)}
                >
                  <span className="hero__dot-track">
                    {i === index ? <span className="hero__dot-fill" ref={fillRef} /> : null}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="hero__pause"
              aria-label={userPaused ? 'Reanudar carátulas' : 'Pausar carátulas'}
              aria-pressed={userPaused}
              onClick={() => setUserPaused((p) => !p)}
            >
              <span>{userPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</span>
            </button>
          </div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}

function SlideView({
  slide,
  i,
  n,
  state,
  dir,
  loadMedia,
  featured,
  shelfTitle,
  contacts,
  wa,
  innerRef,
  bgRef,
}: {
  slide: Slide;
  i: number;
  n: number;
  state: 'active' | 'leaving' | 'idle';
  dir: Dir;
  loadMedia: boolean;
  featured: Product[];
  shelfTitle: string;
  contacts: Contacts;
  wa: string;
  innerRef: (el: HTMLDivElement | null) => void;
  bgRef: (el: HTMLDivElement | null) => void;
}) {
  const media = hasMedia(slide);
  const isActive = state === 'active';
  const cta = ctaLink(slide.ctaTarget, wa);
  const cls = ['slide', `slide--${slide.style}`, media && 'has-media', `is-${state}`, dir !== 'none' && `dir-${dir}`]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cls}
      role="group"
      aria-roledescription="carátula"
      aria-label={`${i + 1} de ${n}`}
      aria-hidden={isActive ? undefined : true}
      inert={!isActive}
    >
      <div className="slide__bg" ref={bgRef}>
        {media ? (
          loadMedia ? (
            <>
              <SlideMedia media={slide.media} active={isActive} eager={i === 0} />
              <span className="slide__veil" />
            </>
          ) : null
        ) : (
          <SlideArt style={slide.style} />
        )}
      </div>

      <div className="slide__inner" ref={innerRef}>
        <div className="slide__copy">
          <h2 className="slide__title slide__part" style={vars({ '--p': 0, '--d': '42px', '--b': '6px' })}>
            <Emph text={slide.title} />
          </h2>
          {slide.text ? (
            <p className="slide__text slide__part" style={vars({ '--p': 1, '--d': '26px' })}>
              {fillContacts(slide.text, contacts)}
            </p>
          ) : null}
          <div className="slide__ctas slide__part" style={vars({ '--p': 2, '--d': '16px' })}>
            <a
              className={`btn ${ctaClass(slide)}`}
              href={cta.href}
              {...(cta.external ? { target: '_blank', rel: 'noopener' } : {})}
              onClick={cta.external ? undefined : (e) => scrollToTarget(e, cta.href)}
            >
              {cta.external ? <WhatsAppIcon /> : null}
              {/* Sin número de WhatsApp el botón lleva a la tienda: que también lo diga */}
              {slide.ctaTarget === 'whatsapp' && !wa ? 'Ver la tienda' : slide.ctaLabel || 'Ver la tienda'}
              {cta.external ? null : <ArrowRight aria-hidden="true" />}
            </a>
            {slide.style === 'lila' && wa && slide.ctaTarget !== 'whatsapp' ? (
              <a className="btn btn--glass" href={wa} target="_blank" rel="noopener">
                <WhatsAppIcon /> Escríbeme
              </a>
            ) : null}
          </div>
        </div>
        {slide.style === 'lila' ? (
          <div className="slide__aside slide__part" style={vars({ '--p': 3, '--d': '20px' })}>
            <Shelf title={shelfTitle} products={featured} loading={false} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ctaClass(slide: Slide): string {
  if (slide.style === 'noir' || (slide.style === 'lila' && hasMedia(slide))) return 'btn--pearl';
  if (slide.style === 'romance') return 'btn--noir';
  return 'btn--ink';
}

function ctaLink(target: SlideTarget, wa: string): { href: string; external: boolean } {
  if (target === 'whatsapp') return wa ? { href: wa, external: true } : { href: '#tienda', external: false };
  return { href: `#${target}`, external: false };
}

/** Si la sección destino está apagada, el botón lleva a la tienda. */
function scrollToTarget(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (document.getElementById(href.slice(1))) return;
  e.preventDefault();
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('tienda')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}

/** Mientras llega la tienda: el marco lila con esqueletos (todavía sin rotar). */
function HeroSkeleton({ shelfTitle }: { shelfTitle: string }) {
  return (
    <section id="inicio" className="hero" data-section="inicio" aria-busy="true">
      <h1 className="sr-only">
        {STORE_NAME} · {STORE_TAGLINE}
      </h1>
      <div className="hero__frame">
        <div className="hero__stage">
          <div className="slide slide--lila is-active">
            <div className="slide__bg">
              <SlideArt style="lila" />
            </div>
            <div className="slide__inner">
              <div className="slide__copy hero__sk" aria-hidden="true">
                <span className="skeleton sk-title" />
                <span className="skeleton sk-title" style={{ width: '70%' }} />
                <span className="skeleton sk-line" style={{ width: '85%' }} />
                <span className="skeleton sk-line" style={{ width: '60%' }} />
              </div>
              <div className="slide__aside">
                <Shelf title={shelfTitle} products={[]} loading />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
