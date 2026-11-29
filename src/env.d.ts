/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Dirección del proyecto de Supabase. Vacía → modo demostración. */
  readonly PUBLIC_SUPABASE_URL?: string;
  /** Clave publicable (sb_publishable_…). Vacía → modo demostración. */
  readonly PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
