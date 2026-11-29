/**
 * Banner: una imagen de la dueña de lado a lado (debajo de «Cómo comprar»), con versión para celular
 * y enlace opcionales. Sin imagen se ve el banner de fábrica: un collage con sus propios productos.
 */
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { safeHref } from '@/core/format';
import type { Product, SiteSections } from '@/core/types';
import { cdn } from '@/data/media/cloudinary';
import { estrella } from '@/shared/brand/estrella';
import { NoPhoto } from '@/shared/brand/NoPhoto';
import { MediaImg, useMediaSrc } from '@/shared/ui/Media';

export function Banner({ s, products }: { s: SiteSections['banner']; products: Product[] }) {
  const href = safeHref(s.link);
  const external = /^https?:/i.test(href);
  if (!s.image) {
    return (
      <section id="banner" className="banner banner--default" data-section="banner" aria-label="Banner de Pro Beauty">
        <BannerDefault products={products} />
      </section>
    );
  }
  const picture = <BannerPicture image={s.image} mobileImage={s.mobileImage} alt={s.alt || 'Banner de Pro Beauty'} />;
  return (
    <section id="banner" className="banner banner--image" data-section="banner">
      {href ? (
        <a className="banner__link" href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
          {picture}
        </a>
      ) : (
        picture
      )}
    </section>
  );
}

/** La imagen de la dueña: la de celular en pantallas angostas si la subió. */
function BannerPicture({ image, mobileImage, alt }: { image: string; mobileImage: string; alt: string }) {
  const desktop = useMediaSrc(image);
  const mobile = useMediaSrc(mobileImage);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(false), [desktop, mobile]);
  if (!desktop) return <span className="banner__img banner__img--wait skeleton" aria-hidden="true" />;
  return (
    <picture>
      {mobileImage && mobile ? <source media="(max-width: 700px)" srcSet={cdn(mobile, 1000)} /> : null}
      <img
        className={`banner__img fade-img${loaded ? ' is-loaded' : ''}`}
        src={cdn(desktop, 2200)}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
        }}
      />
    </picture>
  );
}

/** Banner de fábrica: título editorial y un collage de tres productos de la tienda. */
function BannerDefault({ products }: { products: Product[] }) {
  const picks = products.filter((p) => p.images[0]).slice(0, 3);
  return (
    <div className="banner__stage">
      <div className="wrap banner__grid">
        <div className="banner__copy">
          <p className="banner__title">
            Belleza que <span className="banner__script">se siente tuya</span>
          </p>
          <p className="banner__text">
            Maquillaje y cuidado de la piel elegidos uno por uno. Mira lo nuevo y arma tu bolsa en un minuto.
          </p>
          <a className="btn btn--ink banner__cta" href="#tienda">
            Ver la tienda <ArrowRight />
          </a>
        </div>
        <div className="banner__collage" aria-hidden="true">
          {[0, 1, 2].map((i) => {
            const p = picks[i];
            return (
              <figure key={i} className={`banner__card banner__card--${i + 1}`}>
                {p ? <MediaImg src={p.images[0]!} alt="" width={520} /> : <NoPhoto />}
              </figure>
            );
          })}
          <svg className="banner__sparks" viewBox="0 0 400 300">
            <path d={estrella(46, 40, 16)} />
            <path d={estrella(368, 66, 11)} />
            <path d={estrella(340, 262, 18)} />
          </svg>
        </div>
      </div>
    </div>
  );
}
