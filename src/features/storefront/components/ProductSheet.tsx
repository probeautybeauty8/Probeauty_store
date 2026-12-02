/** Ficha completa del producto: galería de hasta 30 fotos, tonos, cantidad y compra. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ChevronDown, Minus, Plus, ShoppingBag } from 'lucide-react';
import { isSoldOut, maxQty, shownStock } from '@/core/cart';
import { money, stockText } from '@/core/format';
import type { Category, Contacts, Product } from '@/core/types';
import { productMessage, waLink } from '@/core/whatsapp';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { MediaImg } from '@/shared/ui/Media';
import { Sheet } from '@/shared/ui/Sheet';
import { toast } from '@/shared/ui/Toast';
import { Price } from '@/features/storefront/components/Price';
import { $bagOpen, $cart, $openProduct, cartAdd } from '@/features/storefront/state';

function Gallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  const go = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });
  // Con muchas fotos las miniaturas se deslizan: la de la foto que se ve queda siempre a la vista
  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = thumbs.current;
    const thumb = row?.children[index] as HTMLElement | undefined;
    if (!row || !thumb) return;
    const left = thumb.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + thumb.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollTo({ left: left - (row.clientWidth - thumb.offsetWidth) / 2, behavior: 'smooth' });
  }, [index]);
  if (!images.length) return <NoPhoto className="gallery__empty" />;
  return (
    <div className="gallery">
      <div className="gallery__track" ref={track}>
        {images.map((src, i) => (
          <div className="gallery__slide" key={src + i}>
            <MediaImg src={src} alt={i === 0 ? name : `${name}, foto ${i + 1}`} width={1200} eager={i === 0} />
          </div>
        ))}
      </div>
      {images.length > 1 ? (
        <div className="gallery__thumbs" role="tablist" aria-label="Fotos" ref={thumbs}>
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Foto ${i + 1}`}
              className={`gallery__thumb${i === index ? ' is-active' : ''}`}
              onClick={() => go(i)}
            >
              <MediaImg src={src} alt="" width={160} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface SheetProps {
  products: Product[];
  categories: Category[];
  contacts: Contacts;
}

export function ProductSheet({ products, categories, contacts }: SheetProps) {
  const id = useStore($openProduct);
  const lines = useStore($cart);
  const [last, setLast] = useState<Product | null>(null);
  const p = useMemo(() => products.find((x) => x.id === id) ?? null, [products, id]);
  useEffect(() => {
    if (p) setLast(p);
  }, [p]);
  const shown = p ?? last;
  const [shade, setShade] = useState('');
  const [qty, setQty] = useState(1);
  useEffect(() => {
    setShade(p?.shades[0]?.name ?? '');
    setQty(1);
  }, [p]);

  if (!shown) return null;
  const sold = isSoldOut(shown);
  const visible = shownStock(shown);
  const inBag = lines.filter((l) => l.productId === shown.id && l.shade === shade).reduce((a, l) => a + l.qty, 0);
  const limit = Math.max(0, maxQty(shown) - inBag);
  const category = categories.find((c) => c.id === shown.categoryId);
  const details = [
    ['Contenido', shown.size],
    ['Acabado', shown.finish],
    ['Tipo de piel', shown.skinType],
    ['Categoría', category?.name ?? ''],
  ].filter(([, v]) => v);
  const ask = waLink(contacts.whatsapp, productMessage(shown, shade));
  const close = () => $openProduct.set(null);
  const add = () => {
    cartAdd(shown, shade, qty);
    close();
    toast(`${shown.name} está en tu bolsa`, { label: 'Ver bolsa', run: () => $bagOpen.set(true) });
  };

  return (
    <Sheet open={!!p} onClose={close} label={shown.name} side="center" material="liquid" width={980} className="psheet">
      <div className="psheet__grid">
        <Gallery images={shown.images} name={shown.name} />
        <div className="psheet__info">
          {shown.brand ? <p className="psheet__brand">{shown.brand}</p> : null}
          <h2 className="psheet__name">{shown.name}</h2>
          <Price p={shown} big />
          {/* «Agotado» siempre se dice; cuántas quedan, solo si la dueña eligió mostrarlo */}
          {sold ? (
            <p className="psheet__stock num is-sold">Agotado por ahora</p>
          ) : visible !== null ? (
            <p className="psheet__stock num">{stockText(visible, true)}</p>
          ) : null}
          {shown.description ? <p className="psheet__desc">{shown.description}</p> : null}

          {shown.shades.length ? (
            <fieldset className="shades">
              <legend>
                Tono: <strong>{shade}</strong>
              </legend>
              <div className="shades__list">
                {shown.shades.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    className={`shade${s.name === shade ? ' is-active' : ''}`}
                    onClick={() => setShade(s.name)}
                    aria-pressed={s.name === shade}
                    aria-label={s.name}
                    title={s.name}
                  >
                    <span style={{ background: s.hex }} />
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {details.length ? (
            <dl className="psheet__facts">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {shown.benefits ? (
            <details className="psheet__more">
              <summary>
                Beneficios <ChevronDown aria-hidden="true" />
              </summary>
              <p>{shown.benefits}</p>
            </details>
          ) : null}
          {shown.howToUse ? (
            <details className="psheet__more">
              <summary>
                Modo de uso <ChevronDown aria-hidden="true" />
              </summary>
              <p>{shown.howToUse}</p>
            </details>
          ) : null}

          <div className="psheet__buy">
            {sold ? null : (
              <div className="stepper" aria-label="Cantidad">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Una menos"
                  disabled={qty <= 1}
                >
                  <Minus />
                </button>
                <span className="num" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(limit, q + 1))}
                  aria-label="Una más"
                  disabled={qty >= limit}
                >
                  <Plus />
                </button>
              </div>
            )}
            <button type="button" className="btn btn--ink psheet__add" onClick={add} disabled={sold || limit <= 0}>
              <ShoppingBag />
              {sold ? 'Agotado' : limit <= 0 ? 'Ya tienes todas las disponibles' : 'Agregar a mi bolsa'}
              {!sold && limit > 0 && shown.price !== null ? (
                <span className="num psheet__addprice"> · {money(shown.price * qty)}</span>
              ) : null}
            </button>
          </div>
          {ask ? (
            <a className="btn btn--glass btn--block" href={ask} target="_blank" rel="noopener">
              <WhatsAppIcon />
              {sold ? 'Avísame cuando regrese' : 'Preguntar por WhatsApp'}
            </a>
          ) : null}
        </div>
      </div>
    </Sheet>
  );
}
