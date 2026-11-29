/**
 * Conversación de WhatsApp de ejemplo dentro de un iPhone negro: la clienta manda su pedido y la
 * tienda contesta sola, como en una conversación real.
 *  - Se reproduce al entrar en pantalla, se pausa si sale de la vista o si la pestaña no está visible,
 *    y vuelve a empezar cuando la sección reaparece después de haber salido del todo (o con «Ver de nuevo»).
 *  - Solo se mueve el chat de adentro: la página nunca se desplaza.
 *  - Con «reducir movimiento» se ve la conversación completa y quieta.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Camera, ChevronLeft, Mic, Phone, Plus, RotateCcw, Video } from 'lucide-react';
import { STORE_NAME } from '@/core/config';

type Who = 'me' | 'store';

type Beat =
  | { kind: 'send'; who: Who; text: string; time: string }
  /** La tienda leyó los mensajes de la clienta: las palomitas se ponen azules. */
  | { kind: 'read' }
  /** La tienda empieza a escribir (hasta su siguiente mensaje). */
  | { kind: 'typing' };

/** Un paso de la conversación y cuánto se espera antes de que ocurra. */
interface Step {
  wait: number;
  beat: Beat;
}

interface Msg {
  who: Who;
  text: string;
  time: string;
  read: boolean;
}

/** «10:24 a. m.» con espacios que no se cortan. */
const hour = (hm: string) => `${hm} a. m.`;

/** El guion: tiempos pensados para leerse como una conversación real (≈ 11 s en total). */
function script(order: string, customer: string, items: number): Step[] {
  const have = items > 1 ? 'Sí tengo los dos productos disponibles.' : 'Sí lo tengo disponible.';
  return [
    { wait: 500, beat: { kind: 'send', who: 'me', text: order, time: hour('10:24') } },
    { wait: 1100, beat: { kind: 'read' } },
    { wait: 600, beat: { kind: 'typing' } },
    {
      wait: 1500,
      beat: { kind: 'send', who: 'store', text: `¡Hola, ${customer}! 💜 Gracias por tu pedido.`, time: hour('10:25') },
    },
    { wait: 700, beat: { kind: 'typing' } },
    {
      wait: 2000,
      beat: {
        kind: 'send',
        who: 'store',
        text: `${have} ¿Te lo envío a domicilio o prefieres recogerlo?`,
        time: hour('10:25'),
      },
    },
    { wait: 1700, beat: { kind: 'send', who: 'me', text: 'A domicilio, por favor 🙌', time: hour('10:26') } },
    { wait: 700, beat: { kind: 'read' } },
    { wait: 600, beat: { kind: 'typing' } },
    {
      wait: 1800,
      beat: {
        kind: 'send',
        who: 'store',
        text: '¡Perfecto! Te confirmo el costo del envío y la forma de pago. ✨',
        time: hour('10:26'),
      },
    },
  ];
}

/** Lo que se ve después de los primeros `played` pasos. */
function derive(steps: Step[], played: number): { msgs: Msg[]; typing: boolean } {
  const msgs: Msg[] = [];
  let typing = false;
  for (const { beat } of steps.slice(0, played)) {
    if (beat.kind === 'send') {
      msgs.push({ who: beat.who, text: beat.text, time: beat.time, read: false });
      typing = false;
    } else if (beat.kind === 'read') {
      for (const m of msgs) if (m.who === 'me') m.read = true;
    } else typing = true;
  }
  return { msgs, typing };
}

export function WhatsAppChat({ order, customer, items }: { order: string; customer: string; items: number }) {
  const steps = useMemo(() => script(order, customer, items), [order, customer, items]);
  const total = steps.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [played, setPlayed] = useState(0);
  const [started, setStarted] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [still, setStill] = useState(false);
  /** Lista para reproducirse la próxima vez que entre en pantalla. */
  const armed = useRef(true);
  const patternId = `wa-garabatos-${useId().replace(/[^\w-]/g, '')}`;

  // Reducir movimiento: la conversación completa, sin escribir ni animar
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setStill(mq.matches);
      if (mq.matches) setPlayed(total);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [total]);

  // Empieza al entrar en pantalla; si la sección sale del todo, la próxima vez vuelve a empezar
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        const visible = e.intersectionRatio >= 0.4;
        setInView(visible);
        if (!e.isIntersecting) armed.current = true;
        if (visible && armed.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          armed.current = false;
          setPlayed(0);
          setStarted(true);
        }
      },
      { threshold: [0, 0.4] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Al volver con «atrás» el navegador puede restaurar la página congelada (bfcache): ni el observador ni los
  // temporizadores se reactivan solos y la conversación quedaba quieta a medias. Se reinicia desde el principio.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const box = rootRef.current?.getBoundingClientRect();
      const visible = !!box && box.bottom > innerHeight * 0.2 && box.top < innerHeight * 0.8;
      armed.current = !visible;
      setPageVisible(document.visibilityState === 'visible');
      setInView(visible);
      setPlayed(0);
      setStarted(visible);
    };
    addEventListener('pageshow', onShow);
    return () => removeEventListener('pageshow', onShow);
  }, []);

  // Pestaña oculta: la conversación espera
  useEffect(() => {
    const on = () => setPageVisible(document.visibilityState === 'visible');
    on();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  const running = started && inView && pageVisible && !still && played < total;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setPlayed((p) => p + 1), steps[played]?.wait ?? 0);
    return () => window.clearTimeout(id);
  }, [running, played, steps]);

  // Cada mensaje nuevo empuja la conversación hacia arriba, como en el chat de verdad
  // (se mueve la lista, no se desplaza nada: la página se queda quieta).
  const lastHeight = useRef(0);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const h = list.offsetHeight;
    const delta = h - lastHeight.current;
    lastHeight.current = h;
    if (still || played === 0 || delta <= 0 || typeof list.animate !== 'function') return;
    for (const a of list.getAnimations()) a.cancel();
    list.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], {
      duration: 380,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }, [played, still]);

  const replay = () => {
    for (const a of listRef.current?.getAnimations() ?? []) a.cancel();
    setPlayed(0);
    setStarted(true);
  };

  const { msgs, typing } = derive(steps, played);
  const finished = played >= total;

  return (
    <div className="wphone" ref={rootRef}>
      <figure className="wphone__fig" aria-labelledby={`${patternId}-cap`}>
        <div className="wphone__device">
          <div className="wphone__screen">
            <span className="wphone__island" aria-hidden="true" />
            <StatusBar />
            <div className="wchat__head" aria-hidden="true">
              <ChevronLeft className="wchat__back" strokeWidth={2.4} />
              <span className="wchat__avatar">
                <svg viewBox="440 -10 380 240">
                  <use href="#pb-logo-labios" />
                </svg>
              </span>
              <span className="wchat__who">
                <strong>{STORE_NAME}</strong>
                <small>{typing ? 'escribiendo…' : 'en línea'}</small>
              </span>
              <Video className="wchat__icon" strokeWidth={1.9} />
              <Phone className="wchat__icon" strokeWidth={1.9} />
            </div>
            <div className="wchat__body">
              <Wallpaper id={patternId} />
              <div className="wchat__list" ref={listRef}>
                <span className="wchat__date" aria-hidden="true">
                  Hoy
                </span>
                {msgs.map((m, i) => {
                  const prev = msgs[i - 1];
                  const next = msgs[i + 1];
                  const newSender = !prev || prev.who !== m.who;
                  const tail = (!next || next.who !== m.who) && !(typing && m.who === 'store' && i === msgs.length - 1);
                  return <Bubble key={i} m={m} tail={tail} gap={newSender} customer={customer} />;
                })}
                {typing && !still ? <Typing gap={msgs[msgs.length - 1]?.who !== 'store'} /> : null}
              </div>
            </div>
            <div className="wchat__input" aria-hidden="true">
              <Plus strokeWidth={2} />
              <span className="wchat__field">Mensaje</span>
              <Camera strokeWidth={1.9} />
              <Mic strokeWidth={1.9} />
              <span className="wphone__home" />
            </div>
          </div>
        </div>
        <figcaption className="wphone__cap" id={`${patternId}-cap`}>
          Así llega tu pedido por WhatsApp
        </figcaption>
      </figure>
      {still ? null : (
        <button
          type="button"
          className={`wphone__replay${finished ? '' : ' is-waiting'}`}
          onClick={replay}
          tabIndex={finished ? 0 : -1}
          aria-hidden={!finished}
        >
          <RotateCcw aria-hidden="true" /> Ver de nuevo
        </button>
      )}
    </div>
  );
}

function Bubble({ m, tail, gap, customer }: { m: Msg; tail: boolean; gap: boolean; customer: string }) {
  const out = m.who === 'me';
  return (
    <div className={`wb ${out ? 'wb--out' : 'wb--in'}${tail ? ' wb--tail' : ''}${gap ? ' wb--gap' : ''}`}>
      <span className="sr-only">{out ? `${customer}:` : `${STORE_NAME}:`}</span>
      <WaLines text={m.text} side={out ? 'out' : 'in'} />
      <span className="wb__meta" aria-hidden="true">
        {m.time}
        {out ? <Ticks read={m.read} /> : null}
      </span>
    </div>
  );
}

/** «Escribiendo…»: la burbuja con tres puntos. */
function Typing({ gap }: { gap: boolean }) {
  return (
    <div className={`wb wb--in wb--tail wb--typing${gap ? ' wb--gap' : ''}`} aria-hidden="true">
      <span className="wb__dots">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

/** Texto con el formato de WhatsApp (*negrita*, _cursiva_), con espacio al final para la hora. */
function WaLines({ text, side }: { text: string; side: 'out' | 'in' }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="wb__line">
          {format(line)}
          {line === '' ? ' ' : null}
          {i === lines.length - 1 ? <span className={`wb__spacer wb__spacer--${side}`} aria-hidden="true" /> : null}
        </span>
      ))}
    </>
  );
}

function format(line: string): ReactNode[] {
  return line
    .split(/(\*[^*]+\*|_[^_]+_)/g)
    .filter(Boolean)
    .map((part, j) =>
      part.length > 2 && part.startsWith('*') && part.endsWith('*') ? (
        <strong key={j}>{part.slice(1, -1)}</strong>
      ) : part.length > 2 && part.startsWith('_') && part.endsWith('_') ? (
        <em key={j}>{part.slice(1, -1)}</em>
      ) : (
        <span key={j}>{part}</span>
      ),
    );
}

/** Palomitas dobles: grises al llegar, azules cuando la tienda lo leyó. */
function Ticks({ read }: { read: boolean }) {
  return (
    <svg className={`wb__ticks${read ? ' is-read' : ''}`} viewBox="0 0 16 11" aria-hidden="true">
      <path
        d="M1.4 5.9 4.5 9 10.5 2.1M6.9 8.4l.6.6 6.1-6.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Barra de estado del iPhone: hora, señal, wifi y batería. */
function StatusBar() {
  return (
    <div className="wphone__status" aria-hidden="true">
      <span className="wphone__time">9:41</span>
      <span className="wphone__icons">
        <svg viewBox="0 0 18 12" width="18" height="12">
          <rect x="0" y="8" width="3" height="4" rx="0.8" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
          <rect x="10" y="3" width="3" height="9" rx="0.8" />
          <rect x="15" y="0" width="3" height="12" rx="0.8" />
        </svg>
        <svg viewBox="0 0 16 12" width="16" height="12">
          <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .4 10.6 10.6 0 0 0 .5 3.4l1.2 1.3A9 9 0 0 1 8 2.2Z" />
          <path d="M8 5.6c1.5 0 2.8.6 3.9 1.5l1.2-1.3A7.4 7.4 0 0 0 8 3.8a7.4 7.4 0 0 0-5.1 2l1.2 1.3C5.2 6.2 6.5 5.6 8 5.6Z" />
          <path d="M8 9c.6 0 1.1.2 1.6.6L8 11.4 6.4 9.6C6.9 9.2 7.4 9 8 9Z" />
        </svg>
        <svg viewBox="0 0 27 12" width="27" height="12">
          <rect x="0.5" y="0.5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="18" height="8" rx="2" />
          <path d="M25 4v4c.8-.3 1.4-1.1 1.4-2S25.8 4.3 25 4Z" opacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

/** Fondo del chat: beige con garabatos de maquillaje (labial, labios, corazón, brillos, polvera, esmalte). */
function Wallpaper({ id }: { id: string }) {
  return (
    <svg className="wchat__wall" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="128" height="128" patternUnits="userSpaceOnUse">
          <g
            fill="none"
            stroke="#8f7f6c"
            strokeOpacity="0.2"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <g transform="rotate(-14 18 28)">
              <rect x="12" y="27" width="11" height="15" rx="1.5" />
              <path d="M13 27v-4h9v4M14 23v-7l7-4v11" />
            </g>
            <path d="M50 24c3.5-4.5 8-5 10-2 2-3 6.5-2.5 10 2-3 5.5-7 7.5-10 7.5S53 29.5 50 24ZM50 24c6 1.6 14 1.6 20 0" />
            <path d="M104 36c-6-4.5-9-7.7-9-11 0-2.6 2-4.5 4.4-4.5 1.9 0 3.6 1.1 4.6 2.8 1-1.7 2.7-2.8 4.6-2.8 2.4 0 4.4 1.9 4.4 4.5 0 3.3-3 6.5-9 11Z" />
            <path d="M26 62c.8 5 2.2 6.4 7 7.2-4.8.8-6.2 2.2-7 7.2-.8-5-2.2-6.4-7-7.2 4.8-.8 6.2-2.2 7-7.2Z" />
            <circle cx="68" cy="76" r="9" />
            <circle cx="68" cy="76" r="5.5" />
            <g transform="rotate(12 106 80)">
              <rect x="100" y="78" width="12" height="13" rx="3" />
              <path d="M103 78v-8h6v8" />
            </g>
            <path d="M40 104c.5 3 1.3 3.8 4.3 4.3-3 .5-3.8 1.3-4.3 4.3-.5-3-1.3-3.8-4.3-4.3 3-.5 3.8-1.3 4.3-4.3Z" />
            <path d="M84 118l15-15M95 101l3 3M92 104l3 3" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
