/** Módulo 2 · Categorías: orden, mostrar u ocultar, crear y editar. */
import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronRight, Plus, Tags } from 'lucide-react';
import { plural } from '@/core/format';
import type { Category, CategoryInput } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg } from '@/shared/ui/Media';
import { toast, toastError } from '@/shared/ui/Toast';
import { CategoryEditor } from '@/features/admin/categories/CategoryEditor';
import { cx, Empty, PageHead, RowSkeleton, Switch } from '@/features/admin/shared/controls';
import { reorderCategories, saveCategory, useCategories, useProducts } from '@/features/admin/shared/queries';

const emptyCategory = (): CategoryInput => ({ name: '', description: '', image: '', visible: true });

export default function CategoriesPage() {
  const categories = useCategories();
  const products = useProducts();
  const [editing, setEditing] = useState<CategoryInput | null>(null);
  const list = categories.data ?? [];
  const count = (id: string) => (products.data ?? []).filter((p) => p.categoryId === id).length;

  const move = async (i: number, d: number) => {
    const ids = list.map((c) => c.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    try {
      await reorderCategories(ids);
    } catch (e) {
      toastError(e);
    }
  };

  const toggle = async (c: Category, visible: boolean) => {
    try {
      await saveCategory({ id: c.id, name: c.name, description: c.description, image: c.image, visible });
      toast(visible ? `«${c.name}» se ve en la tienda` : `«${c.name}» quedó oculta`);
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <>
      <PageHead
        title="Categorías"
        text="Ordénalas como quieres que aparezcan en la tienda. Cada una puede llevar su foto."
        action={
          <button type="button" className="btn btn--ink" onClick={() => setEditing(emptyCategory())}>
            <Plus /> Nueva categoría
          </button>
        }
      />
      {categories.isPending ? (
        <RowSkeleton rows={4} />
      ) : !list.length ? (
        <Empty
          icon={<Tags />}
          title="Aún no tienes categorías"
          text="Crea categorías como Labios, Ojos o Cuidado de la piel para que tus clientas encuentren todo rápido."
          action={
            <button type="button" className="btn btn--ink" onClick={() => setEditing(emptyCategory())}>
              <Plus /> Nueva categoría
            </button>
          }
        />
      ) : (
        <div className="alist">
          {list.map((c, i) => (
            <div key={c.id} className={cx('arow arow--cat', !c.visible && 'is-off')}>
              <button
                type="button"
                className="arow__hit"
                onClick={() => setEditing({ ...c })}
                aria-label={`Editar ${c.name}`}
              />
              <span className="arow__thumb arow__thumb--round">
                {c.image ? <MediaImg src={c.image} alt="" width={160} /> : <NoPhoto />}
              </span>
              <span className="arow__main">
                <span className="arow__title">{c.name}</span>
                <span className="arow__meta">
                  {plural(count(c.id), 'producto', 'productos')}
                  {c.description ? ` · ${c.description}` : ''}
                </span>
              </span>
              <span className="arow__end">
                <span className="arow__order">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => void move(i, -1)}
                    disabled={i === 0}
                    aria-label={`Subir ${c.name}`}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => void move(i, 1)}
                    disabled={i === list.length - 1}
                    aria-label={`Bajar ${c.name}`}
                  >
                    <ArrowDown />
                  </button>
                </span>
                <Switch checked={c.visible} onChange={(v) => void toggle(c, v)} label={`Mostrar ${c.name}`} />
                <ChevronRight className="arow__chev" aria-hidden="true" />
              </span>
            </div>
          ))}
        </div>
      )}
      <CategoryEditor value={editing} count={editing?.id ? count(editing.id) : 0} onClose={() => setEditing(null)} />
    </>
  );
}
