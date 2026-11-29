/**
 * Inicio de sesión del panel, en dos partes: a la izquierda el logo animado y el formulario; a la derecha
 * un panel con frases dedicadas a la dueña (LoginShowcase). En el celular el panel va arriba, más bajito.
 *
 * Cuatro pantallas en la misma tarjeta: entrar, «¿olvidaste tu contraseña?» (pide el enlace), «revisa tu
 * correo» y «elige tu nueva contraseña» (al abrir el enlace del correo). Con una sesión guardada no se ve
 * el formulario: login.astro muestra el labial (clase con-sesion) mientras se confirma y se abre el panel.
 */
import { useEffect, useState, type SyntheticEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, LogIn, Mail, LockKeyhole, Send } from 'lucide-react';
import { PASSWORD_MIN, passwordProblem } from '@/core/validation';
import { getRepository, isConnected } from '@/data';
import { cachedLogoUrl } from '@/data/storefront-cache';
import { Logo } from '@/shared/brand/Logo';
import { markOwnLogo } from '@/shared/brand/own-logo';
import { LipstickStage, type Lift } from '@/features/auth/LipstickStage';
import { LoginShowcase } from '@/features/auth/LoginShowcase';

type View = 'entrar' | 'olvide' | 'enviado' | 'nueva';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** El labial de login.astro tapa la tarjeta mientras se abre la cuenta. */
const waiting = (on: boolean) => document.documentElement.classList.toggle('con-sesion', on);

/**
 * Entrar: en el celular el labial se guarda primero (unos 400 ms) y después aparece el cargador; en la
 * computadora, o con «reducir movimiento», de inmediato.
 */
function enter(replace: boolean): void {
  const go = () => {
    waiting(true);
    if (replace) location.replace('/admin');
    else location.assign('/admin');
  };
  const phone = matchMedia('(max-width: 960px)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (phone && !still) setTimeout(go, 420);
  else go();
}

export default function LoginApp() {
  const [view, setView] = useState<View>('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [leaving, setLeaving] = useState(false);
  // Terminada la entrada, lo que aparece después (errores, otra pantalla) entra rápido y sin esperar
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2300);
    return () => clearTimeout(t);
  }, []);

  // La barra del labial sube un poco más con cada campo lleno (y se guarda al entrar)
  const filled = (a: boolean, b: boolean): Lift => ((a ? 1 : 0) + (b ? 1 : 0)) as Lift;
  const lift: Lift = leaving
    ? 'out'
    : view === 'entrar'
      ? filled(EMAIL.test(email.trim()), !!password)
      : view === 'nueva'
        ? filled(password.length >= PASSWORD_MIN, !!repeat && repeat === password)
        : view === 'enviado'
          ? 2
          : filled(EMAIL.test(email.trim()), false);

  useEffect(() => {
    setLogoUrl(cachedLogoUrl());
    // El enlace del correo llega como /login#access_token=…&type=recovery (o #error=… si venció).
    // Se lee antes de crear el cliente de Supabase, que limpia la dirección al leerlo.
    const hash = location.hash;
    const recovery = /type=recovery/.test(hash);
    if (/error/.test(hash) && !recovery) {
      setView('olvide');
      setNotice('El enlace ya venció o ya se usó. Escribe tu correo y te enviamos uno nuevo.');
      history.replaceState(null, '', location.pathname);
    }
    if (recovery) setView('nueva');
    let alive = true;
    void (async () => {
      const b = await getRepository();
      // Si ya hay sesión, directo al panel (el labial sigue en pantalla hasta que cargue)
      if (!recovery && (await b.session().catch(() => null))) {
        location.replace('/admin');
        return;
      }
      waiting(false);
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

  const go = (v: View) => {
    setView(v);
    setError('');
    setNotice('');
    setPassword('');
    setRepeat('');
    setShow(false);
  };

  const signIn = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) return setError('Escribe tu correo y tu contraseña.');
    setBusy(true);
    try {
      await (await getRepository()).signIn(email, password);
      setLeaving(true);
      enter(false);
    } catch (err) {
      setError((err as Error).message || 'No se pudo iniciar sesión.');
      setBusy(false);
    }
  };

  const sendLink = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!EMAIL.test(email.trim())) return setError('Escribe el correo de tu cuenta.');
    setBusy(true);
    try {
      await (await getRepository()).requestPasswordReset(email);
      go('enviado');
    } catch (err) {
      setError((err as Error).message || 'No se pudo enviar el correo.');
    } finally {
      setBusy(false);
    }
  };

  const saveNew = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const problem = passwordProblem(password, repeat);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      await (await getRepository()).completePasswordReset(password);
      setLeaving(true);
      enter(true);
    } catch (err) {
      setError((err as Error).message || 'No se pudo guardar la contraseña.');
      setBusy(false);
    }
  };

  const eye = (
    <button
      type="button"
      className="lfield__eye"
      onClick={() => setShow((s) => !s)}
      aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
    >
      {show ? <EyeOff /> : <Eye />}
    </button>
  );
  const alert = error ? (
    <p className="login__error" role="alert">
      {error}
    </p>
  ) : null;

  const emailField = (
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
  );

  const head = {
    entrar: ['¡Hola de nuevo!', 'Qué gusto verte otra vez.'],
    olvide: ['Recupera tu contraseña', 'Escribe tu correo y te enviamos un enlace para elegir una nueva.'],
    enviado: ['Revisa tu correo', ''],
    nueva: ['Elige tu nueva contraseña', 'Escríbela dos veces. Con ella vas a entrar desde ahora.'],
  }[view];

  return (
    <main className={`login${ready ? ' is-ready' : ''}`}>
      <a className="login__back" href="/" aria-label="Volver a la tienda">
        <ArrowLeft aria-hidden="true" />
        <span>Volver a la tienda</span>
      </a>
      <section className="login__card" aria-labelledby="login-title">
        {/* Presentación: logo, el labial (solo en el celular) y el saludo */}
        <div className="login__intro">
          <div className="login__logo">
            <Logo animate="load" logoUrl={logoUrl} />
          </div>
          <LipstickStage lift={lift} />
          <h1 className="login__title" id="login-title">
            {head[0]}
          </h1>
          {head[1] ? <p className="login__sub">{head[1]}</p> : null}
        </div>

        {/* La hoja con el formulario (en el celular, de vidrio y anclada abajo) */}
        <div className="login__panel">
          {view === 'entrar' ? (
            <form className="login__form" onSubmit={signIn} noValidate>
              {emailField}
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
                  {eye}
                </span>
              </label>
              <button type="button" className="login__forgot" onClick={() => go('olvide')}>
                ¿Olvidaste tu contraseña?
              </button>
              {alert}
              <button type="submit" className="btn btn--ink btn--block login__submit" disabled={busy}>
                {busy ? <LoaderCircle className="spin" /> : <LogIn />}
                {busy ? 'Entrando…' : 'Entrar'}
              </button>
            </form>
          ) : null}

          {view === 'olvide' ? (
            <form className="login__form" onSubmit={sendLink} noValidate>
              {notice ? <p className="login__ok">{notice}</p> : null}
              {emailField}
              {alert}
              <button type="submit" className="btn btn--ink btn--block login__submit" disabled={busy}>
                {busy ? <LoaderCircle className="spin" /> : <Send />}
                {busy ? 'Enviando…' : 'Enviarme el enlace'}
              </button>
              <button type="button" className="login__forgot login__forgot--center" onClick={() => go('entrar')}>
                Volver a entrar
              </button>
            </form>
          ) : null}

          {view === 'enviado' ? (
            <div className="login__form">
              <p className="login__ok" role="status">
                Si <strong>{email.trim()}</strong> tiene una cuenta, en unos minutos te llega un correo con un enlace
                para elegir tu nueva contraseña. Revisa también la carpeta de spam o de promociones. El enlace sirve una
                sola vez y vence en una hora.
              </p>
              <button type="button" className="btn btn--soft btn--block login__submit" onClick={() => go('entrar')}>
                Volver a entrar
              </button>
            </div>
          ) : null}

          {view === 'nueva' ? (
            <form className="login__form" onSubmit={saveNew} noValidate>
              <label className="lfield">
                <span className="lfield__label">Contraseña nueva</span>
                <span className="lfield__box">
                  <LockKeyhole aria-hidden="true" />
                  <input
                    type={show ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={`Nueva contraseña (${PASSWORD_MIN} o más)`}
                  />
                  {eye}
                </span>
              </label>
              <label className="lfield">
                <span className="lfield__label">Repítela</span>
                <span className="lfield__box">
                  <LockKeyhole aria-hidden="true" />
                  <input
                    type={show ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value)}
                    placeholder="Repite la nueva contraseña"
                  />
                </span>
              </label>
              {alert}
              <button type="submit" className="btn btn--ink btn--block login__submit" disabled={busy}>
                {busy ? <LoaderCircle className="spin" /> : <KeyRound />}
                {busy ? 'Guardando…' : 'Guardar y entrar'}
              </button>
            </form>
          ) : null}

          {!isConnected ? (
            <p className="login__demo">
              <strong>Modo demostración:</strong> entra con cualquier correo y una contraseña de 4 caracteres o más.
            </p>
          ) : null}
        </div>
      </section>
      <LoginShowcase />
    </main>
  );
}
