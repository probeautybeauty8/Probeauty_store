/** Controles del panel (estilo iPhone, táctiles de 44 px): interruptor, campos, encabezado, vacío y confirmación. */
import { useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Sheet } from '@/shared/ui/Sheet';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={cx('switch', checked && 'is-on')}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
    >
      <span className="switch__knob" />
    </button>
  );
}

/** Fila con texto a la izquierda e interruptor a la derecha. */
export function SwitchRow({
  title,
  hint,
  checked,
  onChange,
}: {
  title: string;
  hint?: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="swrow">
      <div>
        <p className="swrow__title">{title}</p>
        {hint ? <p className="swrow__hint">{hint}</p> : null}
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span className="field__label">
        {label}
        {required ? <span className="field__req"> · obligatorio</span> : null}
      </span>
      {children}
      {hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
}

export const TextInput = (p: InputHTMLAttributes<HTMLInputElement>) => <input className="input" {...p} />;

export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea className="input" rows={3} {...p} />
);

/** Número con prefijo (precio). Vacío = null. */
export function MoneyInput({
  value,
  onChange,
  placeholder,
  id,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  id?: string;
}) {
  return (
    <span className="money">
      <span className="money__sym">Q</span>
      <input
        id={id}
        className="input"
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      />
    </span>
  );
}

export function Card({
  title,
  hint,
  children,
  action,
}: {
  title?: string;
  hint?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="acard">
      {title || action ? (
        <header className="acard__head">
          <div>
            {title ? <h2 className="acard__title">{title}</h2> : null}
            {hint ? <p className="acard__hint">{hint}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function PageHead({ title, text, action }: { title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <header className="phead">
      <div>
        <h1 className="phead__title">{title}</h1>
        {text ? <p className="phead__text">{text}</p> : null}
      </div>
      {action ? <div className="phead__action">{action}</div> : null}
    </header>
  );
}

export function Empty({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="aempty">
      <span className="aempty__art">{icon}</span>
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function RowSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="alist" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div className="arow" key={i}>
          <span className="arow__thumb skeleton" />
          <span className="arow__main">
            <span className="skeleton sk-line" style={{ width: '45%', marginTop: 0 }} />
            <span className="skeleton sk-line" style={{ width: '30%' }} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Pregunta de confirmación (solo para acciones que no se deshacen). */
export function useConfirm() {
  const [state, setState] = useState<{
    title: string;
    text: string;
    confirm: string;
    resolve: (ok: boolean) => void;
  } | null>(null);
  const ask = (title: string, text: string, confirm = 'Eliminar') =>
    new Promise<boolean>((resolve) => setState({ title, text, confirm, resolve }));
  const close = (ok: boolean) => {
    state?.resolve(ok);
    setState(null);
  };
  const dialog = (
    <Sheet
      open={!!state}
      onClose={() => close(false)}
      label={state?.title ?? 'Confirmar'}
      side="center"
      width={440}
      className="confirm"
      title={state?.title}
      footer={
        <div className="confirm__actions">
          <button type="button" className="btn btn--soft" onClick={() => close(false)}>
            Cancelar
          </button>
          <button type="button" className="btn btn--danger" onClick={() => close(true)}>
            {state?.confirm}
          </button>
        </div>
      }
    >
      <p className="confirm__text">{state?.text}</p>
    </Sheet>
  );
  return { ask, dialog };
}
