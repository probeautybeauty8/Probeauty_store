/**
 * Subida de fotos y videos del panel.
 *  - ImageUploader: varias fotos (hasta `max`), con avance, orden (la primera es la portada) y quitar.
 *  - SingleImage: una sola foto (portada de categoría, logo).
 *  - MediaField: ninguno / foto / video (el video solo donde la sección lo admite).
 */
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus, Star, Upload, Video, X } from 'lucide-react';
import type { Media, MediaType } from '@/core/types';
import { MediaImg, MediaVideo } from '@/shared/ui/Media';
import { toast, toastError } from '@/shared/ui/Toast';
import { cx } from '@/features/admin/shared/controls';
import { upload } from '@/features/admin/shared/queries';

interface Pending {
  id: string;
  preview: string;
  progress: number;
}

function usePending() {
  const [pending, setPending] = useState<Pending[]>([]);
  const start = (file: File) => {
    const p: Pending = { id: crypto.randomUUID(), preview: URL.createObjectURL(file), progress: 0.02 };
    setPending((l) => [...l, p]);
    return {
      progress: (v: number) => setPending((l) => l.map((x) => (x.id === p.id ? { ...x, progress: v } : x))),
      done: () => {
        setPending((l) => l.filter((x) => x.id !== p.id));
        URL.revokeObjectURL(p.preview);
      },
    };
  };
  return { pending, start };
}

export function ImageUploader({
  value,
  onChange,
  max = 5,
  folder,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
  folder: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { pending, start } = usePending();
  const current = useRef(value);
  current.current = value;
  const room = max - value.length - pending.length;

  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    if (list.length > room)
      toast(`Solo caben ${room} ${room === 1 ? 'foto más' : 'fotos más'} (máximo ${max}).`, undefined, 'error');
    for (const file of list.slice(0, Math.max(0, room))) {
      const job = start(file);
      try {
        const url = await upload(file, { kind: 'image', folder, onProgress: job.progress });
        current.current = [...current.current, url].slice(0, max);
        onChange(current.current);
      } catch (e) {
        toastError(e);
      } finally {
        job.done();
      }
    }
  };

  const move = (i: number, d: number) => {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };
  const cover = (i: number) => onChange([value[i]!, ...value.filter((_, k) => k !== i)]);

  return (
    <div className="upl">
      <div className="upl__grid">
        {value.map((src, i) => (
          <figure key={src + i} className={cx('upl__tile', i === 0 && 'is-cover')}>
            <MediaImg src={src} alt={`Foto ${i + 1}`} width={300} />
            {i === 0 ? <span className="upl__badge">Portada</span> : null}
            <div className="upl__tools">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover a la izquierda">
                <ChevronLeft />
              </button>
              {i > 0 ? (
                <button type="button" onClick={() => cover(i)} aria-label="Usar como portada">
                  <Star />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                aria-label="Mover a la derecha"
              >
                <ChevronRight />
              </button>
            </div>
            <button
              type="button"
              className="upl__remove"
              onClick={() => onChange(value.filter((_, k) => k !== i))}
              aria-label={`Quitar foto ${i + 1}`}
            >
              <X />
            </button>
          </figure>
        ))}
        {pending.map((p) => (
          <figure key={p.id} className="upl__tile is-loading">
            <img src={p.preview} alt="" />
            <span className="upl__progress">
              <span style={{ width: `${Math.round(p.progress * 100)}%` }} />
            </span>
          </figure>
        ))}
        {room > 0 ? (
          <button type="button" className="upl__add" onClick={() => input.current?.click()}>
            <ImagePlus />
            <span>{value.length ? 'Agregar fotos' : 'Subir fotos'}</span>
            <small>
              {value.length + pending.length} de {max}
            </small>
          </button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void pick(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}

export function SingleImage({
  value,
  onChange,
  folder,
  label = 'Subir foto',
  shape = 'square',
  accept = 'image/*',
}: {
  value: string;
  onChange: (v: string) => void;
  folder: string;
  label?: string;
  shape?: 'square' | 'wide' | 'circle';
  accept?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setProgress(0.02);
    try {
      onChange(await upload(file, { kind: 'image', folder, onProgress: setProgress }));
    } catch (e) {
      toastError(e);
    } finally {
      setProgress(null);
    }
  };
  return (
    <div className={`single single--${shape}`}>
      <div className="single__box">
        {value ? <MediaImg src={value} alt="" width={500} /> : <ImagePlus aria-hidden="true" />}
        {progress !== null ? (
          <span className="upl__progress">
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </span>
        ) : null}
      </div>
      <div className="single__actions">
        <button
          type="button"
          className="btn btn--soft btn--sm"
          onClick={() => input.current?.click()}
          disabled={progress !== null}
        >
          <Upload /> {value ? 'Cambiar' : label}
        </button>
        {value ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange('')}>
            Quitar
          </button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

export function MediaField({
  value,
  onChange,
  allowVideo,
  folder,
}: {
  value: Media;
  onChange: (m: Media) => void;
  allowVideo: boolean;
  folder: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const kinds: { id: MediaType; label: string }[] = [
    { id: 'none', label: 'Sin foto' },
    { id: 'image', label: 'Foto' },
    ...(allowVideo ? [{ id: 'video' as MediaType, label: 'Video' }] : []),
  ];
  const pick = async (file: File | undefined) => {
    if (!file) return;
    const kind = value.type === 'video' ? 'video' : 'image';
    setProgress(0.02);
    try {
      const url = await upload(file, { kind, folder, onProgress: setProgress });
      onChange({ ...value, url });
    } catch (e) {
      toastError(e);
    } finally {
      setProgress(null);
    }
  };
  return (
    <div className="mediaf">
      <div className="seg" role="radiogroup" aria-label="Tipo">
        {kinds.map((k) => (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={value.type === k.id}
            className={cx('seg__opt', value.type === k.id && 'is-on')}
            onClick={() =>
              onChange({
                type: k.id,
                url: k.id === value.type ? value.url : '',
                poster: k.id === 'video' ? value.poster : '',
              })
            }
          >
            {k.label}
          </button>
        ))}
      </div>
      {value.type !== 'none' ? (
        <>
          <div className="mediaf__box">
            {value.url ? (
              value.type === 'video' ? (
                <MediaVideo src={value.url} poster={value.poster} className="mediaf__fill" />
              ) : (
                <MediaImg src={value.url} alt="" width={900} className="mediaf__fill" />
              )
            ) : value.type === 'video' ? (
              <Video aria-hidden="true" />
            ) : (
              <ImagePlus aria-hidden="true" />
            )}
            {progress !== null ? (
              <span className="upl__progress">
                <span style={{ width: `${Math.round(progress * 100)}%` }} />
              </span>
            ) : null}
          </div>
          <div className="single__actions">
            <button
              type="button"
              className="btn btn--soft btn--sm"
              onClick={() => input.current?.click()}
              disabled={progress !== null}
            >
              <Upload /> {value.url ? 'Cambiar' : value.type === 'video' ? 'Subir video' : 'Subir foto'}
            </button>
            {value.url ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange({ ...value, url: '' })}>
                Quitar
              </button>
            ) : null}
          </div>
          <p className="field__hint">
            {value.type === 'video'
              ? 'MP4 corto (10 a 20 segundos), sin sonido: se reproduce en bucle. Hasta 100 MB. Con «reducir movimiento» se ve la imagen fija.'
              : 'Una foto horizontal y luminosa se ve mejor. Se guarda optimizada.'}
          </p>
          {value.type === 'video' ? (
            <div className="field">
              <span className="field__label">Imagen mientras carga el video (opcional)</span>
              <SingleImage
                value={value.poster}
                onChange={(poster) => onChange({ ...value, poster })}
                folder={folder}
                label="Subir imagen"
                shape="wide"
              />
            </div>
          ) : null}
          <input
            ref={input}
            type="file"
            accept={value.type === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/*'}
            hidden
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </>
      ) : null}
    </div>
  );
}
