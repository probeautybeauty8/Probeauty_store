/** Editor del banner: una imagen de la dueña de lado a lado, con versión para celular y enlace opcionales. */
import { safeHref } from '@/core/format';
import type { SiteSections } from '@/core/types';
import { Card, Field, TextInput } from '@/features/admin/shared/controls';
import { SingleImage } from '@/features/admin/shared/uploaders';

export function BannerEditor({
  value,
  onChange,
}: {
  value: SiteSections['banner'];
  onChange: (v: SiteSections['banner']) => void;
}) {
  const set = (patch: Partial<SiteSections['banner']>) => onChange({ ...value, ...patch });
  const badLink = value.link.trim() !== '' && !safeHref(value.link);
  return (
    <>
      <Card
        title="Imagen del banner"
        hint="Se muestra de lado a lado, debajo de «Cómo comprar». Horizontal se ve mejor (por ejemplo 1920 × 800). Sin imagen se ve el banner de Pro Beauty."
      >
        <SingleImage
          value={value.image}
          onChange={(image) => set({ image })}
          folder="sitio"
          shape="wide"
          label="Subir banner"
        />
      </Card>
      <Card
        title="Imagen para celular"
        hint="Opcional. Vertical o cuadrada (por ejemplo 1080 × 1350). Si no subes una, el celular usa la principal."
      >
        <SingleImage
          value={value.mobileImage}
          onChange={(mobileImage) => set({ mobileImage })}
          folder="sitio"
          label="Subir imagen"
        />
      </Card>
      <Card title="Detalles">
        <Field
          label="¿Qué muestra la imagen?"
          hint="La leen los lectores de pantalla y los buscadores. Ej. «Nuevos labiales mate de temporada»."
        >
          <TextInput value={value.alt} onChange={(e) => set({ alt: e.target.value })} maxLength={140} />
        </Field>
        <Field
          label="Enlace al tocarla"
          hint={
            badLink
              ? 'Ese enlace no es válido y no se guardará. Usa https://…, #tienda o #novedades.'
              : 'Opcional. Por ejemplo https://instagram.com/tucuenta, #tienda o #novedades.'
          }
        >
          <TextInput
            value={value.link}
            onChange={(e) => set({ link: e.target.value })}
            placeholder="https://…"
            inputMode="url"
            aria-invalid={badLink}
            maxLength={300}
          />
        </Field>
      </Card>
    </>
  );
}
