/**
 * Inicio de sesión del panel, en dos partes: a la izquierda el logo animado y el formulario; a la derecha
 * un panel con frases dedicadas a la dueña (LoginShowcase). En el celular el panel va arriba, más bajito.
 */
import { useEffect, useState, type SyntheticEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, LogIn, Mail, LockKeyhole } from 'lucide-react';
import { getRepository, isConnected } from '@/data';
import { cachedLogoUrl } from '@/data/storefront-cache';
import { Logo } from '@/shared/brand/Logo';
import { markOwnLogo } from '@/shared/brand/own-logo';
import { LoginShowcase } from '@/features/auth/LoginShowcase';

export default function LoginApp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [logoUrl, setLogoUrl] = useState('');

  useEffect(() => {
    setLogoUrl(cachedLogoUrl());
    let alive = true;
    void (async () => {
      const b = await getRepository();
      // Si ya hay sesión, directo al panel
      if (await b.session()) {
        location.replace('/admin');
        return;
      }
      try {
        const sf = await b.storefront();
        if (!alive) return;
        setLogoUrl(sf.brand.logoUrl);
        markOwnLogo(!!sf.brand.logoUrl);
      } catch {
        if (alive) markOwnLogo(!!cachedLogoUrl()); // sin red: lo que diga la última visita
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const submit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setBusy(true);
    try {
      await (await getRepository()).signIn(email, password);
      location.assign('/admin');
    } catch (err) {
      setError((err as Error).message || 'No se pudo iniciar sesión.');
      setBusy(false);
    }
  };

  return (
    <main className="login">
      <a className="login__back" href="/">
        <ArrowLeft /> Volver a la tienda
      </a>
      <section className="login__card" aria-labelledby="login-title">
        <div className="login__logo">
          <Logo animate="load" logoUrl={logoUrl} />
        </div>
        <h1 className="login__title" id="login-title">
          ¡Hola de nuevo!
        </h1>
        <p className="login__sub">Entra a tu panel para consentir a tu tienda.</p>
        <form className="login__form" onSubmit={submit} noValidate>
          <label className="lfield">
            <span className="lfield__label">Correo</span>
            <span className="lfield__box">
              <Mail aria-hidden="true" />
              <input
                type="email"
                inputMode="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                required
              />
            </span>
          </label>
          <label className="lfield">
            <span className="lfield__label">Contraseña</span>
            <span className="lfield__box">
              <LockKeyhole aria-hidden="true" />
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                required
              />
              <button
                type="button"
                className="lfield__eye"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </label>
          {error ? (
            <p className="login__error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn--ink btn--block login__submit" disabled={busy}>
            {busy ? <LoaderCircle className="spin" /> : <LogIn />}
            {busy ? 'Entrando…' : 'Entrar a mi panel'}
          </button>
        </form>
        {!isConnected ? (
          <p className="login__demo">
            <strong>Modo demostración:</strong> entra con cualquier correo y una contraseña de 4 caracteres o más.
          </p>
        ) : null}
      </section>
      <LoginShowcase />
    </main>
  );
}
