/**
 * Aviso a las pestañas de la tienda abiertas en este navegador de que algo cambió en el panel
 * (StoreApp escucha el canal «probeauty» y vuelve a cargar sus datos).
 */
export function notifyStoreChanged(): void {
  try {
    const ch = new BroadcastChannel('probeauty');
    ch.postMessage({ type: 'cambio' });
    ch.close();
  } catch {
    /* navegadores sin BroadcastChannel: la tienda se actualiza al volver a ella o al recargar */
  }
}

/** Envuelve las funciones que modifican datos para que, al terminar bien, avisen a la tienda. */
export function withStoreNotice<T extends object>(repo: T, methods: (keyof T)[]): T {
  const out = { ...repo };
  for (const m of methods) {
    const fn = repo[m];
    if (typeof fn !== 'function') continue;
    (out as Record<keyof T, unknown>)[m] = async (...args: unknown[]) => {
      const result = await (fn as (...a: unknown[]) => Promise<unknown>).apply(repo, args);
      notifyStoreChanged();
      return result;
    };
  }
  return out;
}
