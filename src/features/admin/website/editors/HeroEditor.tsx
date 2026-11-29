/**
 * Editor de la portada: las carátulas que pasan solas. Cada una con su diseño (y su tipografía),
 * título, texto, botón y una foto o video de fondo opcional.
 */
import { BLANK_SLIDE, MAX_SLIDES, SLIDE_STYLES, SLIDE_TARGETS } from '@/core/site';
import type { SiteSections, Slide, SlideStyle, SlideTarget } from '@/core/types';
import { Card, Field, TextArea, TextInput, cx } from '@/features/admin/shared/controls';
import { MediaField } from '@/features/admin/shared/uploaders';
import { ListEditor } from '@/features/admin/website/ListEditor';
import { EMPH, TOKENS, TitleField } from '@/features/admin/website/editors/fields';

const TITLE_HINT: Record<SlideStyle, string> = {
  lila: EMPH,
  noir: 'Encierra entre *asteriscos* la palabra que quieres en cursiva lila.',
  romance: 'Encierra entre *asteriscos* la palabra que quieres en letra caligráfica.',
};

export function HeroEditor({
  value,
  onChange,
  allowVideo,
}: {
  value: SiteSections['inicio'];
  onChange: (v: SiteSections['inicio']) => void;
  allowVideo: boolean;
}) {
  return (
    <>
      <Card
        title="Carátulas"
        hint="Pasan solas, una tras otra. Cada una tiene su diseño, sus textos y su fondo. La primera es la que se ve al entrar."
      >
        <ListEditor<Slide>
          items={value.slides}
          onChange={(slides) => onChange({ ...value, slides })}
          blank={() => structuredClone(BLANK_SLIDE)}
          addLabel="Agregar carátula"
          max={MAX_SLIDES}
          min={1}
          render={(slide, set, i) => <SlideFields slide={slide} onChange={set} index={i} allowVideo={allowVideo} />}
        />
      </Card>
      <Card title="Vitrina de favoritos" hint="Aparece en las carátulas «Lila editorial» con tus productos «Favorito».">
        <Field label="Título de la vitrina">
          <TextInput
            value={value.shelfTitle}
            onChange={(e) => onChange({ ...value, shelfTitle: e.target.value })}
            maxLength={40}
          />
        </Field>
      </Card>
    </>
  );
}

function SlideFields({
  slide,
  onChange,
  index,
  allowVideo,
}: {
  slide: Slide;
  onChange: (s: Slide) => void;
  index: number;
  allowVideo: boolean;
}) {
  const set = (patch: Partial<Slide>) => onChange({ ...slide, ...patch });
  const n = index + 1;
  return (
    <div className="slide-ed">
      <p className="slide-ed__num">Carátula {n}</p>
      <div className="stylepick" role="radiogroup" aria-label={`Diseño de la carátula ${n}`}>
        {SLIDE_STYLES.map((st) => (
          <button
            key={st.id}
            type="button"
            role="radio"
            aria-checked={slide.style === st.id}
            className={cx('stylepick__opt', slide.style === st.id && 'is-on')}
            onClick={() => set({ style: st.id })}
          >
            <span className={`stylepick__swatch stylepick__swatch--${st.id}`} aria-hidden="true">
              Aa
            </span>
            <span className="stylepick__text">
              <strong>{st.label}</strong>
              <small>{st.hint}</small>
            </span>
          </button>
        ))}
      </div>
      <TitleField value={slide.title} onChange={(title) => set({ title })} hint={TITLE_HINT[slide.style]} />
      <Field label="Texto" hint={TOKENS}>
        <TextArea value={slide.text} onChange={(e) => set({ text: e.target.value })} rows={3} maxLength={220} />
      </Field>
      <div className="fgrid">
        <Field label="Texto del botón">
          <TextInput
            value={slide.ctaLabel}
            onChange={(e) => set({ ctaLabel: e.target.value })}
            maxLength={30}
            placeholder="Ej. Ver la tienda"
          />
        </Field>
        <Field label="El botón lleva a">
          <select
            className="input"
            value={slide.ctaTarget}
            onChange={(e) => set({ ctaTarget: e.target.value as SlideTarget })}
          >
            {SLIDE_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field
        label="Foto o video de fondo"
        hint="Opcional. Sin foto, el diseño trae su propio fondo. Horizontal se ve mejor (por ejemplo 1920 × 1080)."
      >
        <MediaField value={slide.media} onChange={(media) => set({ media })} allowVideo={allowVideo} folder="sitio" />
      </Field>
    </div>
  );
}
