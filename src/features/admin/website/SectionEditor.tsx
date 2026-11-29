/** Editores de cada sección de la página (textos, fotos y videos). */
import type { Question, SectionId, SiteSections, Step } from '@/core/types';
import { Card, Field, SwitchRow, TextArea, TextInput } from '@/features/admin/shared/controls';
import { MediaField } from '@/features/admin/shared/uploaders';
import { ListEditor } from '@/features/admin/website/ListEditor';
import { BannerEditor } from '@/features/admin/website/editors/BannerEditor';
import { TOKENS, TitleField } from '@/features/admin/website/editors/fields';
import { HeroEditor } from '@/features/admin/website/editors/HeroEditor';

export function SectionEditor({
  id,
  value,
  onChange,
  allowVideo,
}: {
  id: SectionId;
  value: SiteSections[SectionId];
  onChange: (v: SiteSections[SectionId]) => void;
  allowVideo: boolean;
}) {
  const set = (patch: Record<string, unknown>) => onChange({ ...value, ...patch } as SiteSections[SectionId]);

  if (id === 'aviso') {
    const v = value as SiteSections['aviso'];
    return (
      <Card
        title="Mensajes"
        hint="Se muestran uno a la vez en la cinta de arriba y cambian solos. Cortos y claros funcionan mejor."
      >
        <ListEditor<string>
          items={v.messages}
          onChange={(messages) => set({ messages })}
          blank={() => ''}
          addLabel="Agregar aviso"
          render={(m, setM, i) => (
            <TextInput
              value={m}
              onChange={(e) => setM(e.target.value)}
              placeholder="Ej. Novedades cada semana"
              aria-label={`Aviso ${i + 1}`}
              maxLength={70}
            />
          )}
        />
      </Card>
    );
  }

  if (id === 'inicio') {
    return <HeroEditor value={value as SiteSections['inicio']} onChange={onChange} allowVideo={allowVideo} />;
  }

  if (id === 'banner') {
    return <BannerEditor value={value as SiteSections['banner']} onChange={onChange} />;
  }

  if (id === 'video') {
    const v = value as SiteSections['video'];
    return (
      <>
        <Card
          title="Tu video o tu foto"
          hint="Se ve de lado a lado, sin textos. Horizontal (16:9) es lo ideal para computadora. Mientras no subas nada, la sección no aparece en tu tienda."
        >
          <MediaField value={v.media} onChange={(media) => set({ media })} allowVideo={allowVideo} folder="sitio" />
        </Card>
        <Card
          title="Versión para celular"
          hint="Opcional. Vertical (9:16) llena la pantalla del celular; si no la subes, se usa la de arriba."
        >
          <MediaField
            value={v.mobileMedia}
            onChange={(mobileMedia) => set({ mobileMedia })}
            allowVideo={allowVideo}
            folder="sitio"
          />
        </Card>
        <Card title="Sonido y descripción">
          <SwitchRow
            title="Que el video suene al pasar por aquí"
            hint="Los navegadores solo dejan sonar un video después de que la clienta tocó algo en la página. Mientras tanto se ve en silencio con el botón «Activar sonido», y suena con su primer toque."
            checked={v.sound}
            onChange={(sound) => set({ sound })}
          />
          <Field
            label="Descripción"
            hint="Para quienes usan lector de pantalla. Ej. «Video de Pro Beauty con productos de la tienda»."
          >
            <TextInput value={v.alt} onChange={(e) => set({ alt: e.target.value })} maxLength={140} />
          </Field>
        </Card>
      </>
    );
  }

  if (id === 'conoceme') {
    const v = value as SiteSections['conoceme'];
    return (
      <>
        <Card title="Tu historia">
          <TitleField value={v.title} onChange={(title) => set({ title })} />
          <Field label="Texto" hint={<>Deja una línea en blanco entre párrafos. {TOKENS}</>}>
            <TextArea value={v.text} onChange={(e) => set({ text: e.target.value })} rows={7} maxLength={1400} />
          </Field>
          <Field label="Tu nombre" hint="Se muestra como firma y sobre tu foto. Opcional.">
            <TextInput
              value={v.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Ej. Andrea"
              maxLength={60}
            />
          </Field>
        </Card>
        <Card
          title="Tu foto o un video tuyo"
          hint="Se ve grande, desde la orilla de la pantalla hasta tu texto, con esquinas rectas. Vertical se ve mejor; se recorta solo para llenar el cuadro."
        >
          <MediaField value={v.media} onChange={(media) => set({ media })} allowVideo={allowVideo} folder="sitio" />
        </Card>
      </>
    );
  }

  if (id === 'comoComprar') {
    const v = value as SiteSections['comoComprar'];
    return (
      <>
        <Card title="Textos">
          <TitleField value={v.title} onChange={(title) => set({ title })} />
          <Field label="Texto">
            <TextArea value={v.subtitle} onChange={(e) => set({ subtitle: e.target.value })} rows={2} maxLength={200} />
          </Field>
        </Card>
        <Card title="Pasos" hint="El ejemplo del mensaje de WhatsApp se arma solo con tus productos.">
          <ListEditor<Step>
            items={v.steps}
            onChange={(steps) => set({ steps })}
            blank={() => ({ title: '', text: '' })}
            addLabel="Agregar paso"
            max={5}
            render={(st, setSt, i) => (
              <>
                <TextInput
                  value={st.title}
                  onChange={(e) => setSt({ ...st, title: e.target.value })}
                  placeholder={`Paso ${i + 1}`}
                  aria-label={`Título del paso ${i + 1}`}
                  maxLength={60}
                />
                <TextArea
                  value={st.text}
                  onChange={(e) => setSt({ ...st, text: e.target.value })}
                  rows={2}
                  aria-label={`Texto del paso ${i + 1}`}
                  maxLength={200}
                />
              </>
            )}
          />
        </Card>
      </>
    );
  }

  if (id === 'preguntas') {
    const v = value as SiteSections['preguntas'];
    return (
      <>
        <Card title="Textos">
          <TitleField value={v.title} onChange={(title) => set({ title })} />
          <Field label="Texto" hint={TOKENS}>
            <TextInput value={v.subtitle} onChange={(e) => set({ subtitle: e.target.value })} maxLength={140} />
          </Field>
        </Card>
        <Card title="Preguntas" hint={TOKENS}>
          <ListEditor<Question>
            items={v.items}
            onChange={(items) => set({ items })}
            blank={() => ({ q: '', a: '' })}
            addLabel="Agregar pregunta"
            max={15}
            render={(it, setIt, i) => (
              <>
                <TextInput
                  value={it.q}
                  onChange={(e) => setIt({ ...it, q: e.target.value })}
                  placeholder="Pregunta"
                  aria-label={`Pregunta ${i + 1}`}
                  maxLength={120}
                />
                <TextArea
                  value={it.a}
                  onChange={(e) => setIt({ ...it, a: e.target.value })}
                  placeholder="Respuesta"
                  rows={3}
                  aria-label={`Respuesta ${i + 1}`}
                  maxLength={600}
                />
              </>
            )}
          />
        </Card>
      </>
    );
  }

  if (id === 'contacto') {
    const v = value as SiteSections['contacto'];
    return (
      <Card title="Textos" hint="Tus teléfonos, correo y redes se cambian en Configuración y aparecen aquí solos.">
        <TitleField value={v.title} onChange={(title) => set({ title })} />
        <Field label="Texto" hint={TOKENS}>
          <TextArea value={v.text} onChange={(e) => set({ text: e.target.value })} rows={2} maxLength={200} />
        </Field>
      </Card>
    );
  }

  // categorias, novedades, tienda, favoritos: título y texto
  const v = value as SiteSections['categorias'];
  return (
    <Card title="Textos">
      <TitleField value={v.title} onChange={(title) => set({ title })} />
      <Field label="Texto">
        <TextArea value={v.subtitle} onChange={(e) => set({ subtitle: e.target.value })} rows={2} maxLength={200} />
      </Field>
    </Card>
  );
}
