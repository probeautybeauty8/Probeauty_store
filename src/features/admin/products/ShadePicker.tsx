/**
 * Selector de color de un tono (labial, sombra, base…) con el estilo de Pro Beauty:
 *  - Gotero sobre la foto del producto: tocas o arrastras sobre la foto y una lupa muestra el tono bajo el dedo
 *    (funciona igual en el celular y en la computadora).
 *  - Gotero de pantalla en Chrome y Edge de computadora: toma un color de cualquier parte.
 *  - Paleta de maquillaje y ajuste fino (intensidad y matiz) cómodo con el dedo; o el código hex.
 * En el celular es una hoja que sube desde abajo; en computadora, una ventana centrada.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Pipette } from 'lucide-react';
import { averageRgba, type Hsv, hexToHsv, hsvToHex, isDark, MAKEUP_PALETTE, normalizeHex } from '@/core/color';
import { cdn } from '@/data/media/cloudinary';
import { useMediaSrc } from '@/shared/ui/Media';
import { Sheet } from '@/shared/ui/Sheet';

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };
const eyeDropper = (): EyeDropperCtor | null =>
  typeof window !== 'undefined' && 'EyeDropper' in window
    ? (window as unknown as { EyeDropper: EyeDropperCtor }).EyeDropper
    : null;

/** El círculo de color del tono: al tocarlo abre el selector. */
export function ShadeSwatch({
  hex,
  index,
  images,
  onChange,
}: {
  hex: string;
  index: number;
  images: string[];
  onChange: (hex: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="colorpick"
        style={{ background: hex }}
        onClick={() => setOpen(true)}
        aria-label={`Color del tono ${index + 1}: ${hex}. Cambiar`}
      >
        <Pipette className={isDark(hex) ? 'is-light' : undefined} aria-hidden="true" />
      </button>
      <ShadePicker
        open={open}
        value={hex}
        images={images}
        onClose={() => setOpen(false)}
        onPick={(c) => {
          onChange(c);
          setOpen(false);
        }}
      />
    </>
  );
}

function ShadePicker({
  open,
  value,
  images,
  onClose,
  onPick,
}: {
  open: boolean;
  value: string;
  images: string[];
  onClose: () => void;
  onPick: (hex: string) => void;
}) {
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value));
  const [text, setText] = useState(value);
  const [photo, setPhoto] = useState(0);
  const hex = hsvToHex(hsv);

  // Cada vez que se abre, parte del color actual del tono
  useEffect(() => {
    if (!open) return;
    setHsv(hexToHsv(value));
    setText(value);
    setPhoto(0);
  }, [open, value]);

  const setFromHex = (c: string) => {
    const n = normalizeHex(c);
    if (!n) return;
    // Al elegir un gris o negro se conserva el matiz anterior (si no, la barra de matiz saltaría al rojo)
    setHsv((prev) => {
      const next = hexToHsv(n);
      return next.s === 0 ? { ...next, h: prev.h } : next;
    });
    setText(n);
  };
  const setHsvAndText = (next: Hsv) => {
    setHsv(next);
    setText(hsvToHex(next));
  };

  const Drop = eyeDropper();
  const pickFromScreen = async () => {
    if (!Drop) return;
    try {
      setFromHex((await new Drop().open()).sRGBHex);
    } catch {
      /* canceló el gotero */
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label="Color del tono"
      title="Color del tono"
      side="center"
      width={540}
      className="cpsheet"
      footer={
        <div className="cp__foot">
          <button type="button" className="btn btn--soft" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn btn--ink" onClick={() => onPick(hex)}>
            Usar este color
          </button>
        </div>
      }
    >
      <div className="cp">
        <div className="cp__top">
          <span className="cp__preview" style={{ background: hex }} aria-hidden="true" />
          <label className="cp__code">
            <span>Código</span>
            <input
              className="input"
              value={text}
              maxLength={7}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => {
                setText(e.target.value);
                const n = normalizeHex(e.target.value);
                if (n && e.target.value.replace('#', '').length === 6) setFromHex(n);
              }}
              onBlur={() => setText(hex)}
            />
          </label>
          {Drop ? (
            <button type="button" className="btn btn--soft cp__drop" onClick={() => void pickFromScreen()}>
              <Pipette /> Gotero
            </button>
          ) : null}
        </div>

        {images.length ? (
          <section className="cp__sec">
            <h3 className="cp__h">Tomar el color de la foto</h3>
            <p className="cp__hint">Toca o arrastra sobre la foto: la lupa te muestra el tono exacto.</p>
            {images.length > 1 ? (
              <div className="cp__thumbs" role="group" aria-label="Elegir foto">
                {images.map((src, i) => (
                  <PhotoThumb key={src} src={src} on={i === photo} onClick={() => setPhoto(i)} n={i + 1} />
                ))}
              </div>
            ) : null}
            {images[photo] ? <PhotoSampler src={images[photo]} onPick={setFromHex} /> : null}
          </section>
        ) : null}

        <section className="cp__sec">
          <h3 className="cp__h">Paleta de maquillaje</h3>
          {MAKEUP_PALETTE.map((g) => (
            <div key={g.name} className="cp__group">
              <span className="cp__glabel">{g.name}</span>
              <div className="cp__swatches">
                {g.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="cp__sw"
                    style={{ background: c }}
                    aria-label={`${g.name}: ${c}`}
                    aria-pressed={c === hex}
                    onClick={() => setFromHex(c)}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="cp__sec">
          <h3 className="cp__h">Ajuste fino</h3>
          <SatValSquare hsv={hsv} onChange={setHsvAndText} />
          <HueSlider hsv={hsv} onChange={setHsvAndText} />
        </section>
      </div>
    </Sheet>
  );
}

function PhotoThumb({ src, on, onClick, n }: { src: string; on: boolean; onClick: () => void; n: number }) {
  const url = useMediaSrc(src);
  return (
    <button type="button" className={`cp__thumb${on ? ' is-on' : ''}`} onClick={onClick} aria-pressed={on}>
      {url ? <img src={cdn(url, 160)} alt={`Foto ${n}`} /> : null}
    </button>
  );
}

/** La foto del producto como gotero: se dibuja en un lienzo y se lee el color bajo el dedo (3×3 píxeles). */
function PhotoSampler({ src, onPick }: { src: string; onPick: (hex: string) => void }) {
  const url = useMediaSrc(src);
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [loupe, setLoupe] = useState<{ x: number; y: number; hex: string } | null>(null);
  const [failed, setFailed] = useState(false);

  const prepare = () => {
    const el = img.current;
    if (!el) return;
    try {
      const c = document.createElement('canvas');
      c.width = el.naturalWidth;
      c.height = el.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('sin lienzo');
      ctx.drawImage(el, 0, 0);
      ctx.getImageData(0, 0, 1, 1); // falla aquí si el servidor no permite leer la foto
      canvas.current = c;
      setFailed(false);
    } catch {
      canvas.current = null;
      setFailed(true);
    }
  };

  const sample = (e: PointerEvent<HTMLDivElement>) => {
    const el = img.current;
    const c = canvas.current;
    if (!el || !c) return;
    const box = el.getBoundingClientRect();
    const x = Math.min(box.width - 1, Math.max(0, e.clientX - box.left));
    const y = Math.min(box.height - 1, Math.max(0, e.clientY - box.top));
    const cx = Math.round((x / box.width) * c.width);
    const cy = Math.round((y / box.height) * c.height);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const d = ctx.getImageData(Math.max(0, cx - 1), Math.max(0, cy - 1), 3, 3).data;
    const hex = averageRgba(d);
    setLoupe({ x, y, hex });
    onPick(hex);
  };

  if (!url) return <span className="cp__photo skeleton" aria-hidden="true" />;
  return (
    <div
      className="cp__photo"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        sample(e);
      }}
      onPointerMove={(e) => e.buttons && sample(e)}
      onPointerUp={() => setLoupe(null)}
      onPointerCancel={() => setLoupe(null)}
    >
      <img
        ref={img}
        src={cdn(url, 900)}
        crossOrigin="anonymous"
        alt="Foto del producto para tomar el color"
        draggable={false}
        onLoad={prepare}
      />
      {loupe ? (
        <span className="cp__loupe" style={{ left: loupe.x, top: loupe.y, background: loupe.hex }} aria-hidden="true">
          <span>{loupe.hex}</span>
        </span>
      ) : null}
      {failed ? <p className="cp__fail">No se pudo leer esta foto. Elige el color en la paleta de abajo.</p> : null}
    </div>
  );
}

/** Arrastre con el dedo o el mouse sobre un área: entrega la posición de 0 a 1 en cada eje. */
function useDrag(onMove: (fx: number, fy: number) => void) {
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onMove(
      Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)),
      Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)),
    );
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      at(e);
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => e.buttons && at(e),
  };
}

/** Intensidad (izquierda → derecha) y luz (abajo → arriba) del matiz elegido. */
function SatValSquare({ hsv, onChange }: { hsv: Hsv; onChange: (v: Hsv) => void }) {
  const drag = useDrag((fx, fy) => onChange({ ...hsv, s: fx, v: 1 - fy }));
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!k) return;
    e.preventDefault();
    onChange({
      ...hsv,
      s: Math.min(1, Math.max(0, hsv.s + (k[0] ?? 0))),
      v: Math.min(1, Math.max(0, hsv.v + (k[1] ?? 0))),
    });
  };
  return (
    <div
      className="cp__sv"
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
      }}
      role="slider"
      tabIndex={0}
      aria-label="Intensidad y luz del color (flechas para ajustar)"
      aria-valuetext={`Intensidad ${Math.round(hsv.s * 100)} %, luz ${Math.round(hsv.v * 100)} %`}
      onKeyDown={onKey}
      {...drag}
    >
      <span
        className="cp__knob"
        style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hsvToHex(hsv) }}
      />
    </div>
  );
}

function HueSlider({ hsv, onChange }: { hsv: Hsv; onChange: (v: Hsv) => void }) {
  const drag = useDrag((fx) => onChange({ ...hsv, h: fx * 360 }));
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    onChange({ ...hsv, h: (hsv.h + d + 360) % 360 });
  };
  return (
    <div
      className="cp__hue"
      role="slider"
      tabIndex={0}
      aria-label="Matiz"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(hsv.h)}
      onKeyDown={onKey}
      {...drag}
    >
      <span className="cp__knob" style={{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }} />
    </div>
  );
}
