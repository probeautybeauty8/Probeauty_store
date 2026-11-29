/**
 * «Video o foto»: el video o la foto de la dueña de lado a lado, sin textos.
 *  - Celular: usa la versión vertical si la subió; si no, la de computadora.
 *  - El video se reproduce al quedar a la vista y se pausa al salir (o con la pestaña oculta).
 *  - Sonido: los navegadores solo dejan sonar un video después de que la persona tocó algo en la página.
 *    Si ya tocó, suena solo al llegar; si no, arranca en silencio con el botón «Activar sonido» y se
 *    enciende con su primer toque o tecla mientras la sección está a la vista. Si ella lo silencia, se respeta.
 *  - Con «reducir movimiento» no arranca solo: queda la imagen y un botón para verlo.
 */
import { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import type { Media, SiteSections } from '@/core/types';
import { cdn } from '@/data/media/cloudinary';
import { useMediaSrc } from '@/shared/ui/Media';

const SMALL = '(max-width: 700px)';

/** Portada de un video de Cloudinary (su primer segundo como imagen) cuando no se subió una. */
function autoPoster(url: string): string {
  if (!url.includes('res.cloudinary.com') || !url.includes('/video/upload/')) return '';
  return url.replace('/video/upload/', '/video/upload/so_1,f_auto,q_auto,w_1600/').replace(/\.\w+$/, '.jpg');
}

const hasMedia = (m: Media) => m.type !== 'none' && !!m.url;

/** Fundido en curso de cada video: uno nuevo cancela al anterior (si no, se pelean por el volumen). */
const fades = new WeakMap<HTMLVideoElement, number>();

/** Lleva el volumen a `to` en `ms` (sin saltos); luego llama a `done`. */
function fadeVolume(v: HTMLVideoElement, to: number, ms: number, done?: () => void) {
  const id = (fades.get(v) ?? 0) + 1;
  fades.set(v, id);
  const from = v.volume;
  const t0 = performance.now();
  const step = (now: number) => {
    if (fades.get(v) !== id) return;
    // El reloj del cuadro puede ser anterior a t0: k siempre entre 0 y 1, y el volumen también
    const k = Math.min(1, Math.max(0, (now - t0) / ms));
    v.volume = Math.min(1, Math.max(0, from + (to - from) * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

/** El navegador ya recibió un toque o una tecla en esta página (requisito para sonar). */
const activated = () =>
  (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false;

export function MediaShow({ s, preview }: { s: SiteSections['video']; preview: boolean }) {
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const mq = matchMedia(SMALL);
    const on = () => setSmall(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const desk = hasMedia(s.media) ? s.media : s.mobileMedia;
  const phone = hasMedia(s.mobileMedia) ? s.mobileMedia : s.media;
  const media = small ? phone : desk;

  if (!hasMedia(desk)) {
    // Vacía: no se ve en la tienda; en la vista previa del panel queda un aviso para tocarla y editarla.
    return preview ? (
      <section id="video" className="reel reel--empty" data-section="video">
        <p className="wrap">Aquí va tu video o tu foto, de lado a lado. Tócalo para subirlo.</p>
      </section>
    ) : null;
  }

  const vertical = small && hasMedia(s.mobileMedia);
  return (
    <section
      id="video"
      className={`reel${vertical ? ' reel--vertical' : ''}`}
      data-section="video"
      aria-label={s.alt || 'Video de Pro Beauty'}
    >
      <div className="reel__frame">
        {media.type === 'video' ? (
          <ReelVideo media={media} sound={s.sound} label={s.alt} />
        ) : (
          <ReelImage desk={desk} phone={phone} alt={s.alt} />
        )}
      </div>
    </section>
  );
}

function ReelImage({ desk, phone, alt }: { desk: Media; phone: Media; alt: string }) {
  const deskUrl = useMediaSrc(desk.type === 'image' ? desk.url : desk.poster);
  const phoneUrl = useMediaSrc(phone.type === 'image' ? phone.url : phone.poster);
  if (!deskUrl) return <span className="reel__media skeleton" aria-hidden="true" />;
  return (
    <picture>
      {phoneUrl && phoneUrl !== deskUrl ? <source media={SMALL} srcSet={cdn(phoneUrl, 1080)} /> : null}
      <img className="reel__media" src={cdn(deskUrl, 2200)} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

function ReelVideo({ media, sound, label }: { media: Media; sound: boolean; label: string }) {
  const url = useMediaSrc(media.url);
  const posterSrc = useMediaSrc(media.poster);
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useRef(false);
  /** La persona quiere oírlo: empieza como lo dejó la dueña; cambia si toca el botón. */
  const wantSound = useRef(sound);
  const [muted, setMuted] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [still, setStill] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    wantSound.current = sound;
  }, [sound]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduce);
    v.muted = true;

    const unmute = async () => {
      v.volume = 0;
      v.muted = false;
      try {
        await v.play();
        setMuted(false);
        setBlocked(false);
        fadeVolume(v, 1, 900);
      } catch {
        // El navegador todavía no deja sonar: sigue en silencio y se ofrece el botón.
        v.muted = true;
        setMuted(true);
        setBlocked(true);
        void v.play().catch(() => undefined);
      }
    };
    const start = () => {
      if (reduce) return;
      if (wantSound.current && activated()) void unmute();
      else {
        v.muted = true;
        setMuted(true);
        setBlocked(wantSound.current);
        void v.play().catch(() => undefined);
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        const visible = e.intersectionRatio >= 0.55;
        if (visible === inView.current) return;
        inView.current = visible;
        if (visible && document.visibilityState === 'visible') start();
        if (!visible) {
          setBlocked(false);
          if (v.muted || v.paused) v.pause();
          else fadeVolume(v, 0, 350, () => !inView.current && v.pause());
        }
      },
      { threshold: [0, 0.55] },
    );
    io.observe(v);

    // El primer toque o tecla en cualquier parte de la página habilita el sonido: si está a la vista, suena.
    // En el celular el navegador cuenta el toque al soltar el dedo (pointerup/click), no al apoyarlo.
    const onGesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('.reel__sound, .reel__play')) return;
      if (inView.current && wantSound.current && v.muted && !v.paused) void unmute();
    };
    const GESTURES = ['pointerup', 'click', 'keydown'] as const;
    for (const g of GESTURES) document.addEventListener(g, onGesture, true);

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') v.pause();
      else if (inView.current && !reduce) void v.play().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisibility);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);

    return () => {
      io.disconnect();
      for (const g of GESTURES) document.removeEventListener(g, onGesture, true);
      document.removeEventListener('visibilitychange', onVisibility);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
    };
  }, [url]);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    if (v.muted) {
      wantSound.current = true;
      v.volume = 1;
      v.muted = false;
      void v
        .play()
        .then(() => {
          setMuted(false);
          setBlocked(false);
        })
        .catch(() => {
          v.muted = true;
          setMuted(true);
        });
    } else {
      wantSound.current = false;
      v.muted = true;
      setMuted(true);
      setBlocked(false);
    }
  };

  const watch = () => {
    const v = ref.current;
    if (!v) return;
    wantSound.current = true;
    v.muted = false;
    void v.play().then(() => setMuted(false));
  };

  if (!url) return <span className="reel__media skeleton" aria-hidden="true" />;
  const poster = posterSrc ? cdn(posterSrc, 1600) : autoPoster(url);
  return (
    <>
      <video
        ref={ref}
        className="reel__media"
        src={cdn(url)}
        poster={poster || undefined}
        loop
        playsInline
        muted
        preload="metadata"
        aria-label={label || undefined}
      />
      {still && !playing ? (
        <button type="button" className="reel__play liquid" onClick={watch}>
          <Play /> Ver el video
        </button>
      ) : (
        <button
          type="button"
          className={`reel__sound liquid${blocked ? ' is-asking' : ''}`}
          onClick={toggleSound}
          aria-pressed={!muted}
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
        >
          {muted ? <VolumeX /> : <Volume2 />}
          <span className="reel__sound-text" aria-hidden="true">
            <span>Activar sonido</span>
          </span>
        </button>
      )}
    </>
  );
}
