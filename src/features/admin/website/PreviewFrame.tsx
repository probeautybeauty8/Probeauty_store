/** Vista previa de la tienda (computadora o celular) escalada al espacio disponible. */
import { useEffect, useRef, useState } from 'react';

export function PreviewFrame({
  device,
  onFrame,
}: {
  device: 'desk' | 'phone';
  onFrame: (el: HTMLIFrameElement, add: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(1);
  const W = device === 'desk' ? 1280 : 390;
  const H = device === 'desk' ? 820 : 780;

  useEffect(() => {
    const el = iframe.current;
    if (!el) return;
    onFrame(el, true);
    return () => onFrame(el, false);
  }, [onFrame]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [W]);

  return (
    <div className={`pframe pframe--${device}`} ref={box} style={{ height: H * scale + (device === 'phone' ? 24 : 0) }}>
      <div className="pframe__device" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <iframe ref={iframe} title="Vista previa de la tienda" src="/?vista-previa=1" loading="lazy" />
      </div>
    </div>
  );
}
