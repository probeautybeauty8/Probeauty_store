/**
 * La tienda completa (una sola isla de React).
 *  - Muestra al instante la última copia guardada en el navegador y luego la pone al día.
 *  - Se actualiza sola cuando el panel guarda (misma computadora) o al volver a la pestaña.
 *  - Con ?vista-previa=1 (dentro del panel): aplica los cambios sin guardar que manda el editor
 *    y, al tocar una sección, le pide al panel que abra su editor.
 */
import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { RotateCw } from 'lucide-react';
import { DEFAULT_BRAND, DEFAULT_SITE } from '@/core/site';
import type { Brand, SectionId, Site, Storefront } from '@/core/types';
import { getRepository, isConnected } from '@/data';
import { readStorefrontCache, writeStorefrontCache } from '@/data/storefront-cache';
import { takePrefetchedStorefront } from '@/data/storefront-prefetch';
import { markOwnLogo } from '@/shared/brand/own-logo';
import { LipstickLoader } from '@/shared/ui/LipstickLoader';
import { Toasts } from '@/shared/ui/Toast';
import { Announcement } from '@/features/storefront/components/Announcement';
import { CartSheet } from '@/features/storefront/components/CartSheet';
import { ContactList, Socials, hasContacts } from '@/features/storefront/components/ContactInfo';
import { Footer } from '@/features/storefront/components/Footer';
import { Header } from '@/features/storefront/components/Header';
import { ProductSheet } from '@/features/storefront/components/ProductSheet';
import { About } from '@/features/storefront/sections/About';
import { Banner } from '@/features/storefront/sections/Banner';
import { Catalog } from '@/features/storefront/sections/Catalog';
import { Categories } from '@/features/storefront/sections/Categories';
import { ContactBand } from '@/features/storefront/sections/ContactBand';
import { Faq } from '@/features/storefront/sections/Faq';
import { Hero } from '@/features/storefront/sections/Hero';
import { HowToBuy } from '@/features/storefront/sections/HowToBuy';
import { MediaShow } from '@/features/storefront/sections/MediaShow';
import { ProductRail } from '@/features/storefront/sections/ProductRail';
import { loadCart } from '@/features/storefront/state';
import { initReveal } from '@/features/storefront/reveal';

function remember(sf: Storefront) {
  writeStorefrontCache(sf);
  markOwnLogo(!!sf.brand.logoUrl);
}

export default function StoreApp() {
  const [data, setData] = useState<Storefront | null>(null);
  const [failed, setFailed] = useState('');
  const [draft, setDraft] = useState<{ site?: Site; brand?: Brand }>({});
  const [preview, setPreview] = useState(false);

  const load = useCallback(async () => {
    try {
      const sf = (await takePrefetchedStorefront()) ?? (await (await getRepository()).storefront());
      setData(sf);
      setFailed('');
      remember(sf);
      loadCart(sf.products);
    } catch (e) {
      setFailed((e as Error).message || 'No se pudo cargar la tienda.');
      markOwnLogo(false);
    }
  }, []);

  useEffect(() => {
    const isPreview = new URLSearchParams(location.search).has('vista-previa');
    setPreview(isPreview);
    const cached = readStorefrontCache();
    if (cached) {
      setData(cached);
      loadCart(cached.products);
    } else loadCart();
    void load();

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('probeauty');
      channel.onmessage = () => void load();
    } catch {
      /* navegador sin BroadcastChannel */
    }
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    // Al volver con «atrás» el navegador puede mostrar la página congelada (bfcache) con datos viejos;
    // al volver a la ventana también se pone al día (como mucho una vez cada 10 s).
    let lastFocus = 0;
    const onShow = (e: PageTransitionEvent) => e.persisted && void load();
    const onFocus = () => {
      if (Date.now() - lastFocus < 10_000) return;
      lastFocus = Date.now();
      void load();
    };
    addEventListener('pageshow', onShow);
    addEventListener('focus', onFocus);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
      const msg = e.data as { type?: string; site?: Site; brand?: Brand };
      if (msg.type === 'pb:borrador')
        setDraft({ ...(msg.site ? { site: msg.site } : {}), ...(msg.brand ? { brand: msg.brand } : {}) });
      if (msg.type === 'pb:recargar') {
        setDraft({});
        void load();
      }
      if (msg.type === 'pb:ir' && typeof (msg as { section?: string }).section === 'string') {
        const id = (msg as { section: string }).section;
        document.querySelector(`[data-section="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    addEventListener('message', onMessage);
    if (isPreview && parent !== window) parent.postMessage({ type: 'pb:lista' }, location.origin);
    return () => {
      channel?.close();
      document.removeEventListener('visibilitychange', onVisible);
      removeEventListener('pageshow', onShow);
      removeEventListener('focus', onFocus);
      removeEventListener('message', onMessage);
    };
  }, [load]);

  // Transiciones al bajar donde el CSS ligado al desplazamiento no existe (Firefox, Safari < 26)
  useEffect(() => initReveal(), []);

  // Vista previa: tocar una sección abre su editor en el panel
  const onPreviewClick = (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-section]');
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    parent.postMessage({ type: 'pb:editar', section: el.dataset.section as SectionId }, location.origin);
  };

  const site = draft.site ?? data?.site ?? DEFAULT_SITE;
  const brand = draft.brand ?? data?.brand ?? DEFAULT_BRAND;
  const products = data?.products ?? [];
  const categories = data?.categories ?? [];
  const loading = !data;
  const s = site.sections;
  const c = brand.contacts;

  return (
    <div className={`store${preview ? ' is-preview' : ''}`} onClickCapture={preview ? onPreviewClick : undefined}>
      <a className="skip" href="#tienda">
        Ir a la tienda
      </a>
      {s.aviso.enabled ? (
        <div data-section="aviso">
          <Announcement messages={s.aviso.messages} />
        </div>
      ) : null}
      <Header brand={brand} site={site} />
      <main id="contenido">
        {failed && !data ? (
          <div className="loadfail wrap">
            <p>No pudimos cargar la tienda. {failed}</p>
            <button type="button" className="btn btn--ink" onClick={() => void load()}>
              <RotateCw /> Intentar de nuevo
            </button>
          </div>
        ) : null}
        {s.inicio.enabled ? <Hero s={s.inicio} products={products} contacts={c} loading={loading} /> : null}
        {!loading && s.categorias.enabled ? (
          <Categories s={s.categorias} categories={categories} products={products} />
        ) : null}
        {!loading && s.novedades.enabled ? (
          <ProductRail
            id="novedades"
            section="novedades"
            title={s.novedades.title}
            text={s.novedades.subtitle}
            items={products.filter((p) => p.isNew)}
          />
        ) : null}
        {s.tienda.enabled ? (
          <Catalog s={s.tienda} products={products} categories={categories} loading={loading} />
        ) : null}
        {!loading && s.favoritos.enabled ? (
          <ProductRail
            id="favoritos"
            section="favoritos"
            title={s.favoritos.title}
            text={s.favoritos.subtitle}
            items={products.filter((p) => p.isFeatured)}
            big
          />
        ) : null}
        {!loading && s.video.enabled ? <MediaShow s={s.video} preview={preview} /> : null}
        {!loading && s.conoceme.enabled ? <About s={s.conoceme} contacts={c} /> : null}
        {!loading && s.comoComprar.enabled ? <HowToBuy s={s.comoComprar} products={products} /> : null}
        {!loading && s.banner.enabled ? <Banner s={s.banner} products={products} /> : null}
        {!loading && s.preguntas.enabled ? <Faq s={s.preguntas} contacts={c} /> : null}
        {!loading && s.contacto.enabled ? (
          <ContactBand
            s={s.contacto}
            contacts={c}
            extra={
              hasContacts(c) ? (
                <div className="band__extra">
                  <ContactList contacts={c} />
                  <Socials contacts={c} />
                </div>
              ) : null
            }
          />
        ) : null}
      </main>
      <Footer brand={brand} site={site} demo={!isConnected} />
      <ProductSheet products={products} categories={categories} contacts={c} />
      <CartSheet products={products} contacts={c} />
      {/* Primera visita (sin copia guardada): el labial avisa que el catálogo viene en camino */}
      {loading && !failed ? (
        <div className="store-wait glass">
          <LipstickLoader label="Cargando la tienda…" size="sm" row />
        </div>
      ) : null}
      <Toasts />
    </div>
  );
}
