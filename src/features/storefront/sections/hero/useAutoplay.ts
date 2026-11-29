/**
 * Tiempo de cada carátula. Una animación (Web Animations) llena la píldora del indicador y, al terminar,
 * pasa a la siguiente: el tiempo y la barrita son la misma cosa, así que pausar una pausa la otra.
 * (Web Animations no la acorta «reducir movimiento», que en base.css deja las animaciones CSS en 1 ms.)
 */
import { useEffect, useRef } from 'react';

export function useAutoplay({
  index,
  count,
  paused,
  duration,
  onDone,
}: {
  index: number;
  count: number;
  paused: boolean;
  duration: number;
  onDone: () => void;
}) {
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const anim = useRef<Animation | null>(null);
  const pausedRef = useRef(paused);
  const doneRef = useRef(onDone);

  useEffect(() => {
    pausedRef.current = paused;
    doneRef.current = onDone;
  });

  // Cada carátula nueva arranca su barrita desde cero
  useEffect(() => {
    const el = fillRef.current;
    if (count < 2 || !el || typeof el.animate !== 'function') return;
    const a = el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration,
      easing: 'linear',
      fill: 'forwards',
    });
    a.onfinish = () => doneRef.current();
    if (pausedRef.current) a.pause();
    anim.current = a;
    return () => {
      a.onfinish = null;
      a.cancel();
      if (anim.current === a) anim.current = null;
    };
  }, [index, count, duration]);

  useEffect(() => {
    const a = anim.current;
    if (!a) return;
    if (paused) a.pause();
    else if (a.playState === 'paused') a.play();
  }, [paused]);

  return fillRef;
}
