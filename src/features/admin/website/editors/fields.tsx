/** Campos y ayudas que comparten los editores de secciones. */
import { Field, TextInput } from '@/features/admin/shared/controls';

export const EMPH = 'Encierra entre *asteriscos* la palabra que quieres resaltar en lila.';

export const TOKENS = (
  <>
    Puedes escribir {'{whatsapp}'}, {'{telefono}'} o {'{correo}'}: se cambian solos por tus contactos de Configuración.
  </>
);

export function TitleField({
  value,
  onChange,
  hint = EMPH,
  label = 'Título',
}: {
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  label?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <TextInput value={value} onChange={(e) => onChange(e.target.value)} maxLength={90} />
    </Field>
  );
}
