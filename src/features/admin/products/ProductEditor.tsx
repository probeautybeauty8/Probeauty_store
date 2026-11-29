/** Editor de producto: fotos, datos (solo el nombre es obligatorio), tonos, cantidad y visibilidad. */
import { useState } from 'react';
import { Plus, Trash, X } from 'lucide-react';
import { MAX_IMAGES } from '@/core/config';
import type { Category, ProductInput } from '@/core/types';
import { Sheet } from '@/shared/ui/Sheet';
import { toast, toastError } from '@/shared/ui/Toast';
import { FINISHES, SKINS } from '@/features/admin/products/product-form';
import { Card, Field, MoneyInput, SwitchRow, TextArea, TextInput, useConfirm } from '@/features/admin/shared/controls';
import { deleteProduct, saveProduct } from '@/features/admin/shared/queries';
import { ShadeSwatch } from '@/features/admin/products/ShadePicker';
import { Select } from '@/features/admin/shared/Select';
import { QuickPicks } from '@/features/admin/shared/QuickPicks';
import { ImageUploader } from '@/features/admin/shared/uploaders';

export function ProductEditor({
  value,
  categories,
  onClose,
}: {
  value: ProductInput | null;
  categories: Category[];
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ProductInput | null>(value);
  const [original, setOriginal] = useState<ProductInput | null>(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { ask, dialog } = useConfirm();
  if (value !== original) {
    setOriginal(value);
    setDraft(value);
    setError('');
  }
  const p = draft;
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const dirty = JSON.stringify(draft) !== JSON.stringify(original);

  const close = async () => {
    if (dirty && !(await ask('¿Salir sin guardar?', 'Los cambios de este producto se perderán.', 'Salir sin guardar')))
      return;
    onClose();
  };

  const save = async () => {
    if (!p) return;
    if (!p.name.trim()) {
      setError('Escribe el nombre del producto: es lo único obligatorio.');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveProduct(p);
      toast(p.id ? `«${saved.name}» guardado` : `«${saved.name}» creado`);
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!p?.id) return;
    if (!(await ask(`¿Eliminar «${p.name}»?`, 'Se quitará de la tienda y del panel. No se puede deshacer.'))) return;
    try {
      await deleteProduct(p.id);
      toast('Producto eliminado');
      onClose();
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <>
      <Sheet
        open={!!value}
        onClose={() => void close()}
        label={p?.id ? `Editar ${p.name}` : 'Nuevo producto'}
        title={p?.id ? 'Editar producto' : 'Nuevo producto'}
        width={680}
        className="editor"
        footer={
          <div className="editor__foot">
            {p?.id ? (
              <button type="button" className="btn btn--ghost btn--danger-text" onClick={() => void remove()}>
                <Trash /> Eliminar
              </button>
            ) : (
              <span />
            )}
            <div className="editor__foot-main">
              <button type="button" className="btn btn--soft" onClick={() => void close()}>
                Cancelar
              </button>
              <button type="button" className="btn btn--ink" onClick={() => void save()} disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        }
      >
        {p ? (
          <div className="editor__body">
            {error ? (
              <p className="aerror" role="alert">
                {error}
              </p>
            ) : null}
            <Card
              title="Fotos"
              hint={`Hasta ${MAX_IMAGES}. La primera es la portada; usa las flechas o la estrella para ordenarlas.`}
            >
              <ImageUploader value={p.images} onChange={(v) => set('images', v)} max={MAX_IMAGES} folder="productos" />
            </Card>

            <Card title="Lo esencial">
              <Field label="Nombre" required>
                <TextInput
                  value={p.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Ej. Labial mate Velvet"
                  maxLength={120}
                  autoFocus={!p.id}
                />
              </Field>
              <div className="fgrid">
                <Field label="Marca">
                  <TextInput
                    value={p.brand}
                    onChange={(e) => set('brand', e.target.value)}
                    placeholder="Opcional"
                    maxLength={80}
                  />
                </Field>
                <Field label="Categoría">
                  <Select
                    label="Categoría"
                    value={p.categoryId ?? ''}
                    onChange={(v) => set('categoryId', v || null)}
                    options={[
                      { value: '', label: 'Sin categoría' },
                      ...categories.map((c) => ({ value: c.id, label: c.name })),
                    ]}
                  />
                </Field>
              </div>
              <Field label="Descripción" hint="Se muestra debajo del nombre en la ficha del producto.">
                <TextArea
                  value={p.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Cuéntale a tu clienta por qué le va a encantar."
                  rows={3}
                  maxLength={800}
                />
              </Field>
            </Card>

            <Card title="Precio" hint="Déjalo vacío para mostrar «Precio por confirmar».">
              <div className="fgrid">
                <Field label="Precio">
                  <MoneyInput value={p.price} onChange={(v) => set('price', v)} placeholder="0.00" />
                </Field>
                <Field label="Precio anterior" hint="Si es mayor, se muestra como oferta.">
                  <MoneyInput
                    value={p.compareAtPrice}
                    onChange={(v) => set('compareAtPrice', v)}
                    placeholder="Opcional"
                  />
                </Field>
              </div>
            </Card>

            <Card
              title="Tonos o colores"
              hint="Para labiales, sombras, bases o esmaltes. La clienta elige uno al agregarlo a su bolsa."
            >
              <div className="shades-ed">
                {p.shades.map((s, i) => (
                  <div className="shades-ed__row" key={i}>
                    <ShadeSwatch
                      hex={s.hex}
                      index={i}
                      images={p.images}
                      onChange={(hex) =>
                        set(
                          'shades',
                          p.shades.map((x, k) => (k === i ? { ...x, hex } : x)),
                        )
                      }
                    />
                    <TextInput
                      value={s.name}
                      onChange={(e) =>
                        set(
                          'shades',
                          p.shades.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)),
                        )
                      }
                      placeholder="Nombre del tono"
                      aria-label={`Nombre del tono ${i + 1}`}
                      maxLength={40}
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() =>
                        set(
                          'shades',
                          p.shades.filter((_, k) => k !== i),
                        )
                      }
                      aria-label={`Quitar tono ${i + 1}`}
                    >
                      <X />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn--soft btn--sm"
                  onClick={() => set('shades', [...p.shades, { name: '', hex: '#b98ae0' }])}
                >
                  <Plus /> Agregar tono
                </button>
              </div>
            </Card>

            <Card title="Detalles" hint="Todo es opcional: llena solo lo que aplique a este producto.">
              <div className="fgrid">
                <Field label="Contenido">
                  <TextInput
                    value={p.size}
                    onChange={(e) => set('size', e.target.value)}
                    placeholder="Ej. 30 ml, 3.5 g"
                    maxLength={40}
                  />
                </Field>
                <div>
                  <Field label="Acabado">
                    <TextInput
                      value={p.finish}
                      onChange={(e) => set('finish', e.target.value)}
                      placeholder="Ej. Mate"
                      maxLength={40}
                    />
                  </Field>
                  <QuickPicks
                    label="Acabados comunes"
                    options={FINISHES}
                    value={p.finish}
                    onPick={(v) => set('finish', v)}
                  />
                </div>
              </div>
              <div>
                <Field label="Tipo de piel">
                  <TextInput
                    value={p.skinType}
                    onChange={(e) => set('skinType', e.target.value)}
                    placeholder="Ej. Todo tipo de piel"
                    maxLength={60}
                  />
                </Field>
                <QuickPicks
                  label="Tipos de piel comunes"
                  options={SKINS}
                  value={p.skinType}
                  onPick={(v) => set('skinType', v)}
                />
              </div>
              <Field label="Beneficios o ingredientes">
                <TextArea
                  value={p.benefits}
                  onChange={(e) => set('benefits', e.target.value)}
                  placeholder="Ej. Con vitamina E, larga duración…"
                  rows={2}
                  maxLength={600}
                />
              </Field>
              <Field label="Modo de uso">
                <TextArea
                  value={p.howToUse}
                  onChange={(e) => set('howToUse', e.target.value)}
                  placeholder="Ej. Aplica desde el centro del labio…"
                  rows={2}
                  maxLength={600}
                />
              </Field>
            </Card>

            {/* Dos decisiones aparte: contar las piezas (para «Agotado») y decir en la tienda cuántas quedan */}
            <Card title="Cantidad">
              <SwitchRow
                title="Llevar la cuenta de las piezas"
                hint={
                  p.trackStock
                    ? 'Con 0 se ve «Agotado» y nadie puede pedir más piezas de las que tienes.'
                    : 'Apagado: no se cuentan las piezas y el producto siempre se puede pedir.'
                }
                checked={p.trackStock}
                onChange={(v) => set('trackStock', v)}
              />
              {p.trackStock ? (
                <>
                  <Field label="Piezas disponibles">
                    <TextInput
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      value={p.stock ?? ''}
                      onChange={(e) =>
                        set('stock', e.target.value === '' ? null : Math.max(0, Math.floor(Number(e.target.value))))
                      }
                      placeholder="0"
                    />
                  </Field>
                  <SwitchRow
                    title="Mostrar en la tienda cuántas quedan"
                    hint={
                      p.showQuantity
                        ? 'Las clientas ven «12 disponibles» y, cuando quedan pocas, «¡Quedan 3!».'
                        : 'Apagado: las clientas no ven el número, solo «Agotado» cuando se acaben.'
                    }
                    checked={p.showQuantity}
                    onChange={(v) => set('showQuantity', v)}
                  />
                </>
              ) : null}
            </Card>

            <Card title="Visibilidad y etiquetas">
              <SwitchRow
                title="Publicado"
                hint="Visible en la tienda."
                checked={p.published}
                onChange={(v) => set('published', v)}
              />
              <SwitchRow
                title="Nuevo"
                hint="Aparece en «Recién llegados» con la etiqueta Nuevo."
                checked={p.isNew}
                onChange={(v) => set('isNew', v)}
              />
              <SwitchRow
                title="Favorito"
                hint="Aparece en la vitrina de la portada y en «Favoritos»."
                checked={p.isFeatured}
                onChange={(v) => set('isFeatured', v)}
              />
            </Card>
          </div>
        ) : null}
      </Sheet>
      {dialog}
    </>
  );
}
