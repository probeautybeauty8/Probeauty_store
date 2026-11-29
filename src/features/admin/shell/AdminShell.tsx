/** Marco del panel: barra lateral (computadora), pestañas (celular), avisos y el módulo activo. */
import { useEffect, useState } from 'react';
import { Info, KeyRound, LogOut, Store, UserRound } from 'lucide-react';
import type { AdminUser } from '@/core/types';
import { getRepository, isConnected } from '@/data';
import { rememberOwnLogo } from '@/data/storefront-cache';
import { Logo } from '@/shared/brand/Logo';
import { markOwnLogo } from '@/shared/brand/own-logo';
import { WhatsAppIcon } from '@/shared/ui/BrandIcons';
import { Sheet } from '@/shared/ui/Sheet';
import { cx } from '@/features/admin/shared/controls';
import { useSettings } from '@/features/admin/shared/queries';
import { MODULES, type ModId, readModule } from '@/features/admin/shell/modules';
import { PasswordSheet } from '@/features/admin/shell/PasswordSheet';

export function AdminShell({ user }: { user: AdminUser }) {
  const [mod, setMod] = useState<ModId>(readModule);
  const [menu, setMenu] = useState(false);
  const [password, setPassword] = useState(false);
  const settings = useSettings();
  const brand = settings.data?.brand;

  useEffect(() => {
    const on = () => setMod(readModule());
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);

  // Mantiene sincronizada la marca de «logo propio» que usa la tienda para su bienvenida
  useEffect(() => {
    if (!brand) return;
    rememberOwnLogo(!!brand.logoUrl);
    markOwnLogo(!!brand.logoUrl);
  }, [brand]);

  const go = (id: ModId) => {
    if (id !== mod) history.pushState(null, '', `/admin?modulo=${id}`);
    setMod(id);
    setMenu(false);
    scrollTo({ top: 0 });
  };

  const signOut = async () => {
    await (await getRepository()).signOut();
    location.replace('/login');
  };

  const current = MODULES.find((m) => m.id === mod) ?? MODULES[0]!;
  const View = current.View;
  const initial = user.email.slice(0, 1).toUpperCase();
  const groups = [...new Set(MODULES.map((m) => m.group))];

  return (
    <div className="admin">
      <aside className="side glass" aria-label="Menú del panel">
        <a className="side__logo" href="/admin" aria-label="Pro Beauty, panel">
          <Logo logoUrl={brand?.logoUrl ?? ''} />
          <span>Panel</span>
        </a>
        <nav className="side__nav">
          {groups.map((g) => (
            <div key={g} className="side__group">
              <p className="side__label">{g}</p>
              {MODULES.filter((m) => m.group === g).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={cx('side__link', mod === id && 'is-active')}
                  onClick={() => go(id)}
                  aria-current={mod === id ? 'page' : undefined}
                >
                  <Icon />
                  {label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="side__foot">
          <a className="side__link" href="/">
            <Store /> Ver la tienda
          </a>
          <div className="side__user">
            <span className="avatar" aria-hidden="true">
              {initial}
            </span>
            <span>
              <strong>Administración</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <button type="button" className="side__link" onClick={() => setPassword(true)}>
            <KeyRound /> Cambiar contraseña
          </button>
          <button type="button" className="side__link" onClick={() => void signOut()}>
            <LogOut /> Cerrar sesión
          </button>
        </div>
      </aside>

      <header className="topbar glass">
        <a className="topbar__logo" href="/admin" aria-label="Pro Beauty, panel">
          <Logo logoUrl={brand?.logoUrl ?? ''} />
        </a>
        <span className="topbar__title">{current.label}</span>
        <a className="icon-btn" href="/" aria-label="Ver la tienda">
          <Store />
        </a>
        <button type="button" className="icon-btn" onClick={() => setMenu(true)} aria-label="Tu cuenta">
          <UserRound />
        </button>
      </header>

      <main className="main" id="contenido">
        {!isConnected ? (
          <div className="notice notice--lav">
            <Info aria-hidden="true" />
            <p>
              <strong>Modo demostración.</strong> Los cambios se guardan solo en este navegador y se ven en la tienda de
              esta misma computadora. Para publicarlos, conecta Supabase y Cloudinary (docs/CONEXION.md).
            </p>
          </div>
        ) : null}
        {brand && !brand.contacts.whatsapp && mod !== 'configuracion' ? (
          <div className="notice">
            <WhatsAppIcon aria-hidden="true" />
            <p>
              <strong>Falta tu número de WhatsApp.</strong> Sin él, tus clientas no pueden enviarte su pedido.
            </p>
            <button type="button" className="btn btn--ink btn--sm" onClick={() => go('configuracion')}>
              Configurarlo
            </button>
          </div>
        ) : null}
        <View />
      </main>

      <nav className="tabbar glass" aria-label="Módulos">
        {MODULES.map(({ id, short, Icon }) => (
          <button
            key={id}
            type="button"
            className={cx('tabbar__tab', mod === id && 'is-active')}
            onClick={() => go(id)}
            aria-current={mod === id ? 'page' : undefined}
          >
            <Icon />
            <span>{short}</span>
          </button>
        ))}
      </nav>

      <Sheet open={menu} onClose={() => setMenu(false)} label="Tu cuenta" title="Tu cuenta" width={420}>
        <div className="side__user side__user--sheet">
          <span className="avatar" aria-hidden="true">
            {initial}
          </span>
          <span>
            <strong>Administración</strong>
            <small>{user.email}</small>
          </span>
        </div>
        <div className="account-actions">
          <a className="btn btn--soft btn--block" href="/">
            <Store /> Ver la tienda
          </a>
          <button
            type="button"
            className="btn btn--soft btn--block"
            onClick={() => {
              setMenu(false);
              setPassword(true);
            }}
          >
            <KeyRound /> Cambiar contraseña
          </button>
          <button type="button" className="btn btn--ink btn--block" onClick={() => void signOut()}>
            <LogOut /> Cerrar sesión
          </button>
        </div>
      </Sheet>

      <PasswordSheet open={password} onClose={() => setPassword(false)} email={user.email} />
    </div>
  );
}
