/** Editor de categoría: foto de portada, nombre, descripción y visibilidad. */
import { useState } from 'react';
import { Trash } from 'lucide-react';
import { plural } from '@/core/format';
import type { CategoryInput } from '@/core/types';
import { Sheet } from '@/shared/ui/Sheet';
import { toast, toastError } from '@/shared/ui/Toast';
import { Card, Field, SwitchRow, TextArea, TextInput, useConfirm } from '@/features/admin/shared/controls';
import { deleteCategory, saveCategory } from '@/features/admin/shared/queries';
import { SingleImage } from '@/features/admin/shared/uploaders';

export function CategoryEditor({
  value,
  count,
  onClose,
}: {
  value: CategoryInput | null;
  count: number;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<CategoryInput | null>(value);
  const [original, setOriginal] = useState<CategoryInput | null>(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { ask, dialog } = useConfirm();
  if (value !== original) {
    setOriginal(value);
    setDraft(value);
    setError('');
  }
  const c = draft;
  const set = <K extends keyof CategoryInput>(k: K, v: CategoryInput[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  const save = async () => {
    if (!c) return;
    if (!c.name.trim()) {
      setError('Escribe el nombre de la categoría.');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveCategory(c);
      toast(c.id ? `«${saved.name}» guardada` : `«${saved.name}» creada`);
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!c?.id) return;
    const text = count
      ? `Los ${plural(count, 'producto', 'productos')} de esta categoría quedarán «Sin categoría» (no se borran).`
      : 'No tiene productos. No se puede deshacer.';
    if (!(await ask(`¿Eliminar «${c.name}»?`, text))) return;
    try {
      await deleteCategory(c.id);
      toast('Categoría eliminada');
      onClose();
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <>
      <Sheet
        open={!!value}
        onClose={onClose}
        label={c?.id ? `Editar ${c.name}` : 'Nueva categoría'}
        title={c?.id ? 'Editar categoría' : 'Nueva categoría'}
        width={520}
        className="editor"
        footer={
          <div className="editor__foot">
            {c?.id ? (
              <button type="button" className="btn btn--ghost btn--danger-text" onClick={() => void remove()}>
                <Trash /> Eliminar
              </button>
            ) : (
              <span />
            )}
            <div className="editor__foot-main">
              <button type="button" className="btn btn--soft" onClick={onClose}>
                Cancelar
              </button>
              <button type="button" className="btn btn--ink" onClick={() => void save()} disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        }
      >
        {c ? (
          <div className="editor__body">
            {error ? (
              <p className="aerror" role="alert">
                {error}
              </p>
            ) : null}
            <Card
              title="Foto de portada"
              hint="Se ve en la tarjeta de la categoría en la tienda. Una foto horizontal queda mejor (por ejemplo 1200 × 800)."
            >
              <SingleImage value={c.image} onChange={(v) => set('image', v)} folder="categorias" shape="wide" />
            </Card>
            <Card>
              <Field label="Nombre" required>
                <TextInput
                  value={c.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Ej. Labios"
                  maxLength={60}
                  autoFocus={!c.id}
                />
              </Field>
              <Field label="Descripción">
                <TextArea
                  value={c.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Ej. Labiales, gloss y delineadores."
                  rows={2}
                  maxLength={200}
                />
              </Field>
              <SwitchRow title="Mostrar en la tienda" checked={c.visible} onChange={(v) => set('visible', v)} />
            </Card>
          </div>
        ) : null}
      </Sheet>
      {dialog}
    </>
  );
}
