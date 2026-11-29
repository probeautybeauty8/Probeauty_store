/**
 * Módulo 4 · Configuración: solo el logo y los contactos.
 *  - Logo: con un logo subido, la imagen reemplaza al logo animado en toda la página (sin animación);
 *    al quitarlo vuelve el logo animado de Pro Beauty.
 *  - Contactos: un solo lugar para WhatsApp, teléfono, correo, redes, dirección y horario; la página
 *    entera los lee de aquí, así que cambian en todos lados a la vez.
 */
import { useEffect, useRef, useState } from 'react';
import { RotateCw, Upload } from 'lucide-react';
import { phoneDisplay, socialLabel } from '@/core/format';
import { EMPTY_CONTACTS } from '@/core/site';
import type { Contacts } from '@/core/types';
import { Logo } from '@/shared/brand/Logo';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { toast, toastError } from '@/shared/ui/Toast';
import { Card, Field, PageHead, TextInput } from '@/features/admin/shared/controls';
import { saveBrand, upload, useSettings } from '@/features/admin/shared/queries';

export default function SettingsPage() {
  const settings = useSettings();
  const brand = settings.data?.brand;
  const [contacts, setContacts] = useState<Contacts>(EMPTY_CONTACTS);
  const [saved, setSaved] = useState<Contacts>(EMPTY_CONTACTS);
  const [busy, setBusy] = useState(false);
  const [logoBusy, setLogoBusy] = useState<number | null>(null);
  const [replay, setReplay] = useState(0);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (brand) {
      setContacts(brand.contacts);
      setSaved(brand.contacts);
    }
  }, [brand]);

  const set = (k: keyof Contacts, v: string) => setContacts((c) => ({ ...c, [k]: v }));
  const dirty = JSON.stringify(contacts) !== JSON.stringify(saved);

  const saveContacts = async () => {
    if (!brand) return;
    setBusy(true);
    try {
      const next = await saveBrand({ ...brand, contacts });
      setSaved(next.contacts);
      setContacts(next.contacts);
      toast('Contactos guardados: ya cambiaron en toda tu página');
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  const pickLogo = async (f: File | undefined) => {
    if (!f || !brand) return;
    setLogoBusy(0.02);
    try {
      const url = await upload(f, { kind: 'image', folder: 'logo', onProgress: setLogoBusy });
      await saveBrand({ ...brand, logoUrl: url });
      toast('Tu logo ya se ve en toda la página');
    } catch (e) {
      toastError(e);
    } finally {
      setLogoBusy(null);
    }
  };

  const removeLogo = async () => {
    if (!brand) return;
    try {
      await saveBrand({ ...brand, logoUrl: '' });
      setReplay((r) => r + 1);
      toast('Volvió el logo animado de Pro Beauty');
    } catch (e) {
      toastError(e);
    }
  };

  const wa = phoneDisplay(contacts.whatsapp);

  return (
    <>
      <PageHead
        title="Configuración"
        text="Tu logo y tus contactos. Lo que cambies aquí se actualiza en toda la página."
      />
      <div className="settings">
        <Card
          title="Logo"
          hint={
            brand?.logoUrl
              ? 'Estás usando tu propio logo: se muestra sin animación en la tienda, el inicio de sesión y el panel.'
              : 'Ahora se ve el logo animado de Pro Beauty. Si subes tu propio logo (una foto o imagen), se mostrará sin animación.'
          }
        >
          <div className="logobox">
            <div className="logobox__preview">
              {brand ? (
                <Logo key={replay} animate={brand.logoUrl ? false : 'load'} logoUrl={brand.logoUrl} />
              ) : (
                <span className="skeleton" style={{ display: 'block', height: 120 }} />
              )}
              {logoBusy !== null ? (
                <span className="upl__progress">
                  <span style={{ width: `${Math.round(logoBusy * 100)}%` }} />
                </span>
              ) : null}
            </div>
            <div className="logobox__actions">
              <button
                type="button"
                className="btn btn--ink btn--sm"
                onClick={() => file.current?.click()}
                disabled={logoBusy !== null}
              >
                <Upload /> {brand?.logoUrl ? 'Cambiar mi logo' : 'Subir mi logo'}
              </button>
              {brand?.logoUrl ? (
                <button type="button" className="btn btn--soft btn--sm" onClick={() => void removeLogo()}>
                  Quitar y volver al animado
                </button>
              ) : (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setReplay((r) => r + 1)}>
                  <RotateCw /> Ver la animación
                </button>
              )}
            </div>
            <p className="field__hint">PNG con fondo transparente, SVG o WebP. Se guarda optimizado.</p>
          </div>
          <input
            ref={file}
            type="file"
            accept="image/png,image/svg+xml,image/webp,image/jpeg"
            hidden
            onChange={(e) => {
              void pickLogo(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </Card>

        <Card
          title="Contactos"
          hint="Aparecen en el menú, la portada, la bolsa, la sección de contacto y el pie de página."
        >
          <div className="fgrid">
            <Field
              label="WhatsApp para pedidos"
              hint={
                wa
                  ? `Se mostrará como ${wa}. Aquí llegan los pedidos de la bolsa.`
                  : 'Con o sin código de país (502). Aquí llegan los pedidos.'
              }
            >
              <span className="iconinput">
                <WhatsAppIcon />
                <TextInput
                  type="tel"
                  inputMode="tel"
                  value={contacts.whatsapp}
                  onChange={(e) => set('whatsapp', e.target.value)}
                  placeholder="Ej. 5555 1234"
                />
              </span>
            </Field>
            <Field label="Teléfono para llamadas" hint="Opcional. Si lo dejas vacío se usa el de WhatsApp.">
              <TextInput
                type="tel"
                inputMode="tel"
                value={contacts.phone}
                onChange={(e) => set('phone', e.target.value)}
                placeholder="Opcional"
              />
            </Field>
          </div>
          <Field label="Correo">
            <TextInput
              type="email"
              inputMode="email"
              value={contacts.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="Ej. hola@tutienda.com"
            />
          </Field>
          <div className="fgrid fgrid--3">
            <Field label="Instagram" hint={contacts.instagram ? socialLabel(contacts.instagram) : 'Usuario o enlace'}>
              <span className="iconinput">
                <InstagramIcon />
                <TextInput
                  value={contacts.instagram}
                  onChange={(e) => set('instagram', e.target.value)}
                  placeholder="@usuario"
                />
              </span>
            </Field>
            <Field label="Facebook" hint="Usuario o enlace">
              <span className="iconinput">
                <FacebookIcon />
                <TextInput
                  value={contacts.facebook}
                  onChange={(e) => set('facebook', e.target.value)}
                  placeholder="Página"
                />
              </span>
            </Field>
            <Field label="TikTok" hint={contacts.tiktok ? socialLabel(contacts.tiktok) : 'Usuario o enlace'}>
              <span className="iconinput">
                <TikTokIcon />
                <TextInput
                  value={contacts.tiktok}
                  onChange={(e) => set('tiktok', e.target.value)}
                  placeholder="@usuario"
                />
              </span>
            </Field>
          </div>
          <div className="fgrid">
            <Field label="Dirección o zona">
              <TextInput
                value={contacts.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="Opcional"
              />
            </Field>
            <Field label="Horario de atención">
              <TextInput
                value={contacts.hours}
                onChange={(e) => set('hours', e.target.value)}
                placeholder="Ej. Lunes a sábado, 9:00 a 18:00"
              />
            </Field>
          </div>
          <div className="settings__save">
            {dirty ? <span className="settings__dirty">Tienes cambios sin guardar</span> : <span />}
            <button
              type="button"
              className="btn btn--ink"
              onClick={() => void saveContacts()}
              disabled={!dirty || busy}
            >
              {busy ? 'Guardando…' : 'Guardar contactos'}
            </button>
          </div>
        </Card>
      </div>
    </>
  );
}
