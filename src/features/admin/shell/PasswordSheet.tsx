/**
 * Cambiar la contraseña desde el panel. Pide la actual (por si alguien encuentra el panel abierto) y la
 * nueva dos veces. La cambia en Supabase Auth: desde ese momento es la que sirve para entrar.
 */
import { useEffect, useId, useState, type SyntheticEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { PASSWORD_MIN, passwordProblem } from '@/core/validation';
import { getRepository } from '@/data';
import { Sheet } from '@/shared/ui/Sheet';
import { toast } from '@/shared/ui/Toast';
import { Field, SwitchRow } from '@/features/admin/shared/controls';

export function PasswordSheet({ open, onClose, email }: { open: boolean; onClose: () => void; email: string }) {
  const formId = useId();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Cada vez que se abre, empieza en blanco
  useEffect(() => {
    if (!open) return;
    setCurrent('');
    setNext('');
    setRepeat('');
    setShow(false);
    setError('');
  }, [open]);

  const submit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!current) return setError('Escribe tu contraseña actual.');
    const problem = passwordProblem(next, repeat);
    if (problem) return setError(problem);
    if (next === current) return setError('La contraseña nueva debe ser distinta de la actual.');
    setBusy(true);
    try {
      await (await getRepository()).changePassword(current, next);
      toast('Listo: tu contraseña cambió. Úsala la próxima vez que entres.');
      onClose();
    } catch (err) {
      setError((err as Error).message || 'No se pudo cambiar la contraseña.');
    } finally {
      setBusy(false);
    }
  };

  const type = show ? 'text' : 'password';
  return (
    <Sheet
      open={open}
      onClose={onClose}
      label="Cambiar contraseña"
      title="Cambiar contraseña"
      side="center"
      width={460}
      footer={
        <div className="pw__foot">
          <button type="button" className="btn btn--soft" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" form={formId} className="btn btn--ink" disabled={busy}>
            <KeyRound /> {busy ? 'Guardando…' : 'Guardar contraseña'}
          </button>
        </div>
      }
    >
      <form id={formId} className="pw" onSubmit={submit} noValidate>
        {/* Para que el gestor de contraseñas del teléfono sepa de qué cuenta es */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <Field label="Contraseña actual">
          <input
            className="input"
            type={type}
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </Field>
        <Field
          label="Contraseña nueva"
          hint={`Al menos ${PASSWORD_MIN} caracteres; mejor si mezclas letras y números.`}
        >
          <input
            className="input"
            type={type}
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
        </Field>
        <Field label="Repite la contraseña nueva">
          <input
            className="input"
            type={type}
            autoComplete="new-password"
            value={repeat}
            onChange={(e) => setRepeat(e.target.value)}
          />
        </Field>
        <SwitchRow title="Mostrar las contraseñas" checked={show} onChange={setShow} />
        {error ? (
          <p className="aerror" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Sheet>
  );
}
