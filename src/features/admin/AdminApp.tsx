/** Panel de administración: revisa la sesión (sin sesión → /login) y monta el marco del panel. */
import { useEffect, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import type { AdminUser } from '@/core/types';
import { getRepository } from '@/data';
import { Toasts } from '@/shared/ui/Toast';
import { queryClient } from '@/features/admin/shared/queries';
import { AdminShell } from '@/features/admin/shell/AdminShell';

export default function AdminApp() {
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    void (async () => {
      const u = await (await getRepository()).session().catch(() => null);
      if (!u) {
        location.replace('/login');
        return;
      }
      setUser(u);
      document.documentElement.classList.add('admin-listo');
    })();
  }, []);

  if (!user) return null;
  return (
    <QueryClientProvider client={queryClient}>
      <AdminShell user={user} />
      <Toasts />
    </QueryClientProvider>
  );
}
