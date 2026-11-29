/** La bolsa: líneas del pedido, nombre y nota, total y envío por WhatsApp con vista previa del mensaje. */
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ChevronDown, Minus, Plus, ShoppingBag, Trash } from 'lucide-react';
import { maxQty } from '@/core/cart';
import { money } from '@/core/format';
import type { Contacts, Product } from '@/core/types';
import { cartTotals, orderMessage, waLink } from '@/core/whatsapp';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { MediaImg } from '@/shared/ui/Media';
import { Sheet } from '@/shared/ui/Sheet';
import { WaText } from '@/features/storefront/components/WaText';
import { $bagOpen, $cart, $openProduct, cartClear, cartRemove, cartSetQty } from '@/features/storefront/state';

const NAME_KEY = 'pb-mi-nombre';

export function CartSheet({ products, contacts }: { products: Product[]; contacts: Contacts }) {
  const open = useStore($bagOpen);
  const lines = useStore($cart);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [showMsg, setShowMsg] = useState(false);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const { total, pieces, pending } = cartTotals(lines);
  const message = orderMessage(lines, { customerName: name, note });
  const link = waLink(contacts.whatsapp, message);

  useEffect(() => {
    try {
      setName(localStorage.getItem(NAME_KEY) ?? '');
    } catch {
      /* sin almacenamiento */
    }
  }, []);
  useEffect(() => {
    if (!open) setSent(false);
  }, [open]);

  const close = () => $bagOpen.set(false);
  const send = () => {
    try {
      localStorage.setItem(NAME_KEY, name.trim());
    } catch {
      /* sin almacenamiento */
    }
    setSent(true);
  };

  const footer = lines.length ? (
    sent ? (
      <div className="bag__sent">
        <p>
          <strong>¡Tu pedido va en camino!</strong> Si WhatsApp no se abrió, toca de nuevo el botón.
        </p>
        <div className="bag__sent-actions">
          <button
            type="button"
            className="btn btn--soft btn--sm"
            onClick={() => {
              cartClear();
              setNote('');
              close();
            }}
          >
            Vaciar mi bolsa
          </button>
          <a className="btn btn--ink btn--sm" href={link} target="_blank" rel="noopener">
            <WhatsAppIcon /> Abrir de nuevo
          </a>
        </div>
      </div>
    ) : (
      <div className="bag__checkout">
        <div className="bag__total">
          <span>
            Total{pending ? ' estimado' : ''}{' '}
            <small className="num">
              ({pieces} {pieces === 1 ? 'pieza' : 'piezas'})
            </small>
          </span>
          <strong className="num">{total > 0 ? money(total) : 'Por confirmar'}</strong>
        </div>
        {pending ? (
          <p className="bag__pending">
            {pending === 1 ? 'Un producto tiene' : `${pending} productos tienen`} precio por confirmar: te lo digo por
            WhatsApp.
          </p>
        ) : null}
        {link ? (
          <a className="btn btn--ink btn--block bag__send" href={link} target="_blank" rel="noopener" onClick={send}>
            <WhatsAppIcon /> Enviar pedido por WhatsApp
          </a>
        ) : (
          <p className="bag__nowa">
            Muy pronto podrás enviar tu pedido por WhatsApp. Mientras tanto, guarda tu bolsa: aquí te espera.
          </p>
        )}
      </div>
    )
  ) : null;

  return (
    <Sheet
      open={open}
      onClose={close}
      label="Mi bolsa"
      side="right"
      material="liquid"
      width={460}
      className="bag"
      title={
        <span className="bag__title">
          Mi bolsa{' '}
          {pieces ? (
            <span className="num">
              · {pieces} {pieces === 1 ? 'pieza' : 'piezas'}
            </span>
          ) : null}
        </span>
      }
      footer={footer}
    >
      {lines.length === 0 ? (
        <div className="bag__empty">
          <span className="bag__empty-art" aria-hidden="true">
            <ShoppingBag />
          </span>
          <h3>Tu bolsa está vacía</h3>
          <p>Elige tus favoritos y aquí armamos tu pedido.</p>
          <a className="btn btn--ink" href="#tienda" onClick={close}>
            Ver la tienda
          </a>
        </div>
      ) : (
        <>
          <ul className="bag__lines">
            {lines.map((l) => {
              const p = byId.get(l.productId);
              const limit = maxQty(p);
              return (
                <li key={l.key} className="bline">
                  <button
                    type="button"
                    className="bline__img"
                    onClick={() => {
                      close();
                      $openProduct.set(l.productId);
                    }}
                    aria-label={`Ver ${l.name}`}
                  >
                    {l.image ? <MediaImg src={l.image} alt="" width={200} /> : <NoPhoto />}
                  </button>
                  <div className="bline__info">
                    <p className="bline__name">{l.name}</p>
                    {l.shade ? <p className="bline__shade">Tono {l.shade}</p> : null}
                    <p className="bline__price num">
                      {l.price === null ? 'Precio por confirmar' : money(l.price * l.qty)}
                    </p>
                  </div>
                  <div className="bline__ctrl">
                    <div className="stepper stepper--sm">
                      <button
                        type="button"
                        aria-label={l.qty === 1 ? `Quitar ${l.name}` : 'Una menos'}
                        onClick={() => cartSetQty(l.key, l.qty - 1, p)}
                      >
                        {l.qty === 1 ? <Trash /> : <Minus />}
                      </button>
                      <span className="num">{l.qty}</span>
                      <button
                        type="button"
                        aria-label="Una más"
                        disabled={l.qty >= limit}
                        onClick={() => cartSetQty(l.key, l.qty + 1, p)}
                      >
                        <Plus />
                      </button>
                    </div>
                    {l.qty > 1 ? (
                      <button type="button" className="bline__remove" onClick={() => cartRemove(l.key)}>
                        Quitar
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="bag__form">
            <label className="field">
              <span className="field__label">¿A nombre de quién?</span>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                autoComplete="name"
                maxLength={80}
              />
            </label>
            <label className="field">
              <span className="field__label">Nota para tu pedido (opcional)</span>
              <textarea
                className="input"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Es para regalo, prefiero entrega el sábado…"
                maxLength={300}
              />
            </label>
          </div>

          <details
            className="bag__preview"
            open={showMsg}
            onToggle={(e) => setShowMsg((e.target as HTMLDetailsElement).open)}
          >
            <summary>
              Así llegará tu mensaje <ChevronDown aria-hidden="true" />
            </summary>
            <div className="wa-bubble">
              <WaText text={message} />
            </div>
          </details>
        </>
      )}
    </Sheet>
  );
}
