/** Avisos flotantes (tienda y panel): un mensaje corto con una acción opcional. */
import { useStore } from '@nanostores/react';
import { atom } from 'nanostores';

export interface ToastMsg {
  id: number;
  text: string;
  tone?: 'ok' | 'error';
  action?: { label: string; run: () => void };
}

export const $toast = atom<ToastMsg | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

export function toast(text: string, action?: ToastMsg['action'], tone: ToastMsg['tone'] = 'ok'): void {
  clearTimeout(timer);
  $toast.set({ id: Date.now(), text, tone, ...(action ? { action } : {}) });
  timer = setTimeout(() => $toast.set(null), tone === 'error' ? 6000 : 3600);
}

export const toastError = (e: unknown): void =>
  toast((e as Error)?.message || 'Algo salió mal. Intenta de nuevo.', undefined, 'error');

export function Toasts() {
  const t = useStore($toast);
  return (
    <div className="toasts" aria-live="polite">
      {t ? (
        <div
          className={`toast glass glass-strong${t.tone === 'error' ? ' toast--error' : ''}`}
          key={t.id}
          role={t.tone === 'error' ? 'alert' : 'status'}
        >
          <span>{t.text}</span>
          {t.action ? (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                t.action?.run();
                $toast.set(null);
              }}
            >
              {t.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
