/** Módulo 3 · Sitio web: secciones con interruptor, editor y vista previa en vivo. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, ExternalLink, Eye, Monitor, RotateCw, Smartphone, Sparkles } from 'lucide-react';
import { mergeSite, SECTION_META } from '@/core/site';
import type { SectionId, Site, SiteSections } from '@/core/types';
import { MediaImg } from '@/shared/ui/Media';
import { Sheet } from '@/shared/ui/Sheet';
import { toast, toastError } from '@/shared/ui/Toast';
import { cx, PageHead, RowSkeleton, Switch } from '@/features/admin/shared/controls';
import { saveSite, useSettings } from '@/features/admin/shared/queries';
import { PreviewFrame } from '@/features/admin/website/PreviewFrame';
import { SectionEditor } from '@/features/admin/website/SectionEditor';
import { ICONS, mediaOf, summary } from '@/features/admin/website/section-summary';

export default function WebsitePage() {
  const settings = useSettings();
  const [site, setSite] = useState<Site | null>(null);
  const [editing, setEditing] = useState<SectionId | null>(null);
  const [draft, setDraft] = useState<SiteSections[SectionId] | null>(null);
  const [device, setDevice] = useState<'desk' | 'phone'>('desk');
  const [frameKey, setFrameKey] = useState(0);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const frames = useRef(new Set<HTMLIFrameElement>());

  useEffect(() => {
    if (settings.data && !editing) setSite(settings.data.site);
  }, [settings.data, editing]);

  const preview = useCallback(
    (s: Site | null = site) => {
      if (!s) return null;
      return editing && draft ? { ...s, sections: { ...s.sections, [editing]: draft } } : s;
    },
    [site, editing, draft],
  );

  const post = useCallback((msg: unknown) => {
    for (const f of frames.current) f.contentWindow?.postMessage(msg, location.origin);
  }, []);

  // Cada cambio sin guardar se ve en la vista previa
  useEffect(() => {
    const s = preview();
    if (s) post({ type: 'pb:borrador', site: s });
  }, [preview, post]);

  const open = useCallback(
    (id: SectionId) => {
      if (!site) return;
      setEditing(id);
      setDraft(structuredClone(site.sections[id]));
      post({ type: 'pb:ir', section: id });
    },
    [site, post],
  );

  // La vista previa avisa cuando está lista y cuando tocan una sección
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
      const msg = e.data as { type?: string; section?: SectionId };
      if (msg.type === 'pb:lista') {
        const s = preview();
        if (s) post({ type: 'pb:borrador', site: s });
      }
      if (msg.type === 'pb:editar' && msg.section && msg.section in (site?.sections ?? {})) open(msg.section);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [preview, post, open, site]);

  const toggle = async (id: SectionId, enabled: boolean) => {
    if (!site) return;
    const before = site;
    const next = mergeSite({ ...site, sections: { ...site.sections, [id]: { ...site.sections[id], enabled } } });
    setSite(next);
    try {
      await saveSite(next);
      toast(enabled ? `«${SECTION_META.find((m) => m.id === id)?.label}» ya se ve en tu tienda` : 'Sección oculta');
    } catch (e) {
      setSite(before);
      toastError(e);
    }
  };

  const saveDraft = async () => {
    if (!site || !editing || !draft) return;
    const next = mergeSite({ ...site, sections: { ...site.sections, [editing]: draft } });
    setSaving(true);
    try {
      const saved = await saveSite(next);
      setSite(saved);
      setEditing(null);
      setDraft(null);
      toast('Guardado: ya se ve en tu tienda');
      post({ type: 'pb:recargar' });
    } catch (e) {
      toastError(e);
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setEditing(null);
    setDraft(null);
  };

  const meta = SECTION_META.find((m) => m.id === editing);

  const onFrame = useCallback((el: HTMLIFrameElement, add: boolean) => {
    if (add) frames.current.add(el);
    else frames.current.delete(el);
  }, []);

  const frame = (kind: 'desk' | 'phone') => (
    <PreviewFrame key={`${kind}-${frameKey}`} device={kind} onFrame={onFrame} />
  );

  return (
    <>
      <PageHead
        title="Sitio web"
        text="Cambia fotos, textos y videos de tu página, o apaga las secciones que no quieras mostrar. Todo se publica al guardar."
        action={
          <a className="btn btn--glass" href="/" target="_blank" rel="noopener">
            <ExternalLink /> Ver tienda
          </a>
        }
      />
      <div className="site">
        <div className="site__list">
          <p className="site__tip">
            <Sparkles aria-hidden="true" /> Toca una sección para cambiar sus textos y fotos, o usa el interruptor para
            ocultarla. También puedes tocarla directo en la vista previa.
          </p>
          {!site ? (
            <RowSkeleton rows={6} />
          ) : (
            <div className="alist">
              {SECTION_META.map((m) => {
                const Icon = ICONS[m.id];
                const media = mediaOf(m.id, site.sections);
                const enabled = site.sections[m.id].enabled;
                return (
                  <div key={m.id} className={cx('arow arow--sec', !enabled && 'is-off')}>
                    <button
                      type="button"
                      className="arow__hit"
                      onClick={() => open(m.id)}
                      aria-label={`Editar ${m.label}`}
                    />
                    <span className="arow__thumb arow__thumb--icon">
                      {media?.url && media.type === 'image' ? (
                        <MediaImg src={media.url} alt="" width={160} />
                      ) : media?.poster ? (
                        <MediaImg src={media.poster} alt="" width={160} />
                      ) : (
                        <Icon aria-hidden />
                      )}
                    </span>
                    <span className="arow__main">
                      <span className="arow__title">
                        {m.label}
                        {m.video ? <span className="achip achip--lav">Admite video</span> : null}
                      </span>
                      <span className="arow__meta">{m.hint}</span>
                      <span className="arow__sum">{summary(m.id, site.sections)}</span>
                    </span>
                    <span className="arow__end">
                      <Switch checked={enabled} onChange={(v) => void toggle(m.id, v)} label={`Mostrar ${m.label}`} />
                      <ChevronRight className="arow__chev" aria-hidden="true" />
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <button type="button" className="btn btn--soft site__mobile-preview" onClick={() => setMobilePreview(true)}>
            <Eye /> Ver vista previa
          </button>
        </div>

        <aside className="site__preview" aria-label="Vista previa">
          <div className="site__bar">
            <div className="seg" role="radiogroup" aria-label="Dispositivo">
              <button
                type="button"
                role="radio"
                aria-checked={device === 'desk'}
                className={cx('seg__opt', device === 'desk' && 'is-on')}
                onClick={() => setDevice('desk')}
              >
                <Monitor /> Computadora
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={device === 'phone'}
                className={cx('seg__opt', device === 'phone' && 'is-on')}
                onClick={() => setDevice('phone')}
              >
                <Smartphone /> Celular
              </button>
            </div>
            <span className="site__bar-end">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setFrameKey((k) => k + 1)}
                aria-label="Recargar vista previa"
              >
                <RotateCw />
              </button>
              <a className="icon-btn" href="/" target="_blank" rel="noopener" aria-label="Abrir la tienda">
                <ExternalLink />
              </a>
            </span>
          </div>
          {frame(device)}
        </aside>
      </div>

      <Sheet
        open={mobilePreview}
        onClose={() => setMobilePreview(false)}
        label="Vista previa"
        title="Vista previa"
        className="preview-sheet"
      >
        {mobilePreview ? frame('phone') : null}
      </Sheet>

      <Sheet
        open={!!editing}
        onClose={cancel}
        label={meta?.label ?? 'Sección'}
        title={meta?.label}
        width={560}
        className="editor"
        footer={
          <div className="editor__foot">
            <span className="editor__live">Los cambios se ven en la vista previa antes de guardar.</span>
            <div className="editor__foot-main">
              <button type="button" className="btn btn--soft" onClick={cancel}>
                Cancelar
              </button>
              <button type="button" className="btn btn--ink" onClick={() => void saveDraft()} disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        }
      >
        {editing && draft && meta ? (
          <div className="editor__body">
            <p className="editor__hint">{meta.hint}</p>
            <SectionEditor id={editing} value={draft} onChange={setDraft} allowVideo={meta.video} />
          </div>
        ) : null}
      </Sheet>
    </>
  );
}
