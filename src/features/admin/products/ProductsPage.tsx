/** Módulo 1 · Productos: lista con buscador, filtros y páginas de 15, y acceso al editor. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Package, Plus, Search } from 'lucide-react';
import { isSoldOut } from '@/core/cart';
import { money, plural } from '@/core/format';
import type { Product, ProductInput } from '@/core/types';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg } from '@/shared/ui/Media';
import { toast, toastError } from '@/shared/ui/Toast';
import { ProductEditor } from '@/features/admin/products/ProductEditor';
import { emptyProduct, toInput } from '@/features/admin/products/product-form';
import { cx, Empty, PageHead, RowSkeleton, Switch } from '@/features/admin/shared/controls';
import { Select } from '@/features/admin/shared/Select';
import { saveProduct, useCategories, useProducts } from '@/features/admin/shared/queries';

/** Productos por página. */
const PAGE = 15;

/** Números de página a mostrar: todos si son pocos; si no, la primera, la última y las vecinas (… en medio). */
function pageNumbers(count: number, current: number): (number | null)[] {
  if (count <= 7) return [...Array(count).keys()];
  const keep = new Set([0, count - 1, current - 1, current, current + 1].filter((n) => n >= 0 && n < count));
  const out: (number | null)[] = [];
  [...keep]
    .sort((a, b) => a - b)
    .forEach((n, i, arr) => {
      if (i > 0 && n - (arr[i - 1] ?? n) > 1) out.push(null);
      out.push(n);
    });
  return out;
}

export default function ProductsPage() {
  const products = useProducts();
  const categories = useCategories();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState<'todos' | 'publicados' | 'ocultos'>('todos');
  const [editing, setEditing] = useState<ProductInput | null>(null);
  const [page, setPage] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  // Al buscar o filtrar se vuelve a la primera página
  useEffect(() => setPage(0), [q, cat, status]);
  const names = useMemo(() => new Map((categories.data ?? []).map((c) => [c.id, c.name])), [categories.data]);

  const list = useMemo(() => {
    const words = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(Boolean);
    return (products.data ?? []).filter((p) => {
      if (cat === 'sin' ? p.categoryId : cat && p.categoryId !== cat) return false;
      if (status === 'publicados' && !p.published) return false;
      if (status === 'ocultos' && p.published) return false;
      const hay = `${p.name} ${p.brand} ${names.get(p.categoryId ?? '') ?? ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '');
      return words.every((w) => hay.includes(w));
    });
  }, [products.data, q, cat, status, names]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const current = Math.min(page, pages - 1);
  const shown = list.slice(current * PAGE, current * PAGE + PAGE);
  const goTo = (n: number) => {
    setPage(n);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const all = products.data ?? [];
  const published = all.filter((p) => p.published).length;

  const togglePublished = async (p: Product, v: boolean) => {
    try {
      await saveProduct({ ...toInput(p), published: v });
      toast(v ? `«${p.name}» ya se ve en la tienda` : `«${p.name}» quedó oculto`);
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <>
      <PageHead
        title="Productos"
        text={
          products.data ? `${plural(all.length, 'producto', 'productos')} · ${published} publicados` : 'Tu catálogo'
        }
        action={
          <button type="button" className="btn btn--ink" onClick={() => setEditing(emptyProduct())}>
            <Plus /> Nuevo producto
          </button>
        }
      />
      <div className="toolbar" ref={top}>
        <label className="tsearch">
          <Search aria-hidden="true" />
          <span className="sr-only">Buscar producto</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o marca"
          />
        </label>
        <Select
          className="tselect"
          label="Categoría"
          value={cat}
          onChange={setCat}
          options={[
            { value: '', label: 'Todas las categorías' },
            ...(categories.data ?? []).map((c) => ({ value: c.id, label: c.name })),
            { value: 'sin', label: 'Sin categoría' },
          ]}
        />
        <div className="seg" role="radiogroup" aria-label="Estado">
          {(['todos', 'publicados', 'ocultos'] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={status === s}
              className={cx('seg__opt', status === s && 'is-on')}
              onClick={() => setStatus(s)}
            >
              {s === 'todos' ? 'Todos' : s === 'publicados' ? 'Publicados' : 'Ocultos'}
            </button>
          ))}
        </div>
      </div>

      {products.isPending ? (
        <RowSkeleton rows={5} />
      ) : products.isError ? (
        <Empty
          icon={<Package />}
          title="No se pudo cargar"
          text={(products.error as Error).message}
          action={
            <button type="button" className="btn btn--soft" onClick={() => void products.refetch()}>
              Intentar de nuevo
            </button>
          }
        />
      ) : !all.length ? (
        <Empty
          icon={<Package />}
          title="Crea tu primer producto"
          text="Solo necesitas el nombre; lo demás (fotos, precio, tonos) lo agregas cuando quieras."
          action={
            <button type="button" className="btn btn--ink" onClick={() => setEditing(emptyProduct())}>
              <Plus /> Nuevo producto
            </button>
          }
        />
      ) : !list.length ? (
        <Empty icon={<Search />} title="Sin resultados" text="Prueba con otra palabra o quita los filtros." />
      ) : (
        <>
          <div className="alist">
            {shown.map((p) => (
              <div key={p.id} className={cx('arow', !p.published && 'is-off')}>
                <button
                  type="button"
                  className="arow__hit"
                  onClick={() => setEditing(toInput(p))}
                  aria-label={`Editar ${p.name}`}
                />
                <span className="arow__thumb">
                  {p.images[0] ? <MediaImg src={p.images[0]} alt="" width={160} /> : <NoPhoto />}
                </span>
                <span className="arow__main">
                  <span className="arow__title">{p.name}</span>
                  <span className="arow__meta">
                    {[
                      names.get(p.categoryId ?? '') ?? 'Sin categoría',
                      p.price === null ? 'Precio por confirmar' : money(p.price),
                      p.shades.length ? plural(p.shades.length, 'tono', 'tonos') : '',
                      p.trackStock ? `${p.stock ?? 0} disponibles${p.showQuantity ? '' : ' (no se muestran)'}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className="arow__chips">
                    {p.isNew ? <span className="achip achip--lav">Nuevo</span> : null}
                    {p.isFeatured ? <span className="achip achip--plum">Favorito</span> : null}
                    {!p.published ? <span className="achip">Oculto</span> : null}
                    {isSoldOut(p) ? <span className="achip achip--warn">Agotado</span> : null}
                    {p.images.length ? (
                      <span className="achip achip--ghost">{plural(p.images.length, 'foto', 'fotos')}</span>
                    ) : (
                      <span className="achip achip--warn">Sin fotos</span>
                    )}
                  </span>
                </span>
                <span className="arow__end">
                  <Switch
                    checked={p.published}
                    onChange={(v) => void togglePublished(p, v)}
                    label={`Publicar ${p.name}`}
                  />
                  <ChevronRight className="arow__chev" aria-hidden="true" />
                </span>
              </div>
            ))}
          </div>
          {pages > 1 ? (
            <nav className="pager" aria-label="Páginas de productos">
              <button
                type="button"
                className="pager__step"
                onClick={() => goTo(current - 1)}
                disabled={current === 0}
                aria-label="Página anterior"
              >
                <ChevronLeft />
              </button>
              {pageNumbers(pages, current).map((n, i) =>
                n === null ? (
                  <span key={`gap-${i}`} className="pager__gap" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={cx('pager__num', n === current && 'is-on')}
                    onClick={() => goTo(n)}
                    aria-current={n === current ? 'page' : undefined}
                    aria-label={`Página ${n + 1}`}
                  >
                    {n + 1}
                  </button>
                ),
              )}
              <button
                type="button"
                className="pager__step"
                onClick={() => goTo(current + 1)}
                disabled={current === pages - 1}
                aria-label="Página siguiente"
              >
                <ChevronRight />
              </button>
            </nav>
          ) : null}
          <p className="pager__info num">
            {list.length > PAGE
              ? `${current * PAGE + 1}–${Math.min(list.length, (current + 1) * PAGE)} de ${list.length} productos`
              : plural(list.length, 'producto', 'productos')}
          </p>
        </>
      )}

      <ProductEditor value={editing} categories={categories.data ?? []} onClose={() => setEditing(null)} />
    </>
  );
}
