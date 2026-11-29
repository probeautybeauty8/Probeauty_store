/**
 * Página 404: el logo (animado, o el propio de la dueña), qué pasó y el camino de vuelta.
 * Usa la última copia de la tienda guardada en el navegador; no espera a la red.
 */
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { greetingMessage, waLink } from '@/core/whatsapp';
import { readStorefrontCache } from '@/data/storefront-cache';
import { Logo } from '@/shared/brand/Logo';
import { markOwnLogo } from '@/shared/brand/own-logo';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { Emph } from '@/shared/ui/Emph';

export default function NotFound() {
  const [logoUrl, setLogoUrl] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  useEffect(() => {
    const brand = readStorefrontCache()?.brand;
    setLogoUrl(brand?.logoUrl ?? '');
    setWhatsapp(waLink(brand?.contacts?.whatsapp ?? '', greetingMessage()));
    markOwnLogo(!!brand?.logoUrl);
  }, []);

  return (
    <main className="nf">
      <section className="nf__card glass" aria-labelledby="nf-title">
        <a className="nf__logo" href="/" aria-label="Pro Beauty: ir a la tienda">
          <Logo animate="load" logoUrl={logoUrl} />
        </a>
        <h1 className="nf__title" id="nf-title">
          <Emph text="Esta página *no existe*" />
        </h1>
        <p className="nf__text">
          Quizá el enlace está incompleto o el producto ya no está publicado. En la tienda te espera todo lo demás.
        </p>
        <div className="nf__actions">
          <a className="btn btn--ink" href="/">
            <ArrowLeft aria-hidden="true" /> Volver a la tienda
          </a>
          {whatsapp ? (
            <a className="btn btn--glass" href={whatsapp} target="_blank" rel="noopener">
              <WhatsAppIcon /> Pregúntame por WhatsApp
            </a>
          ) : null}
        </div>
      </section>
    </main>
  );
}
