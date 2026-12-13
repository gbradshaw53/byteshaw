import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { useAuthUser } from '../hooks/useAuthUser';
import { apiFetch } from '../lib/api';
import { appConfirm } from '../components/ui/siteDialog';

interface AdminState {
  user: User | null;
  /** True when the server says this account is an admin. */
  isAdmin: boolean;
  /** True when the server has file storage, so admins can upload files. */
  uploadsReady: boolean;
  /** Admin mode: editing toolbars and "Add widget" are showing. */
  adminMode: boolean;
  setAdminMode: (on: boolean) => void;
  /** Set by a page with unsaved edits, so leaving admin mode can warn first. */
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (dirty: boolean) => void;
}

const AdminContext = createContext<AdminState | null>(null);
const MODE_KEY = 'byteshaw_admin_mode';

export function AdminProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [uploadsReady, setUploadsReady] = useState(false);
  const [adminMode, setMode] = useState(() => localStorage.getItem(MODE_KEY) === 'on');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Ask the server (never trust the browser) whether this account is an admin.
  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setIsAdmin(false);
      return;
    }
    apiFetch<{ isAdmin: boolean; uploadsReady?: boolean }>('/api/me')
      .then((me) => {
        if (cancelled) return;
        setIsAdmin(me.isAdmin);
        setUploadsReady(Boolean(me.uploadsReady));
      })
      .catch(() => !cancelled && setIsAdmin(false));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const setAdminMode = useCallback(
    (on: boolean) => {
      const apply = () => {
        if (!on) setHasUnsavedChanges(false);
        localStorage.setItem(MODE_KEY, on ? 'on' : 'off');
        setMode(on);
      };
      if (!on && hasUnsavedChanges) {
        appConfirm('You have unsaved changes on this page. Leave admin mode and lose them?', { title: 'Unsaved changes', confirmLabel: 'Leave and lose them', cancelLabel: 'Stay' }).then((ok) => ok && apply());
        return;
      }
      apply();
    },
    [hasUnsavedChanges],
  );

  const value = useMemo<AdminState>(
    () => ({ user, isAdmin, uploadsReady, adminMode: isAdmin && adminMode, setAdminMode, hasUnsavedChanges, setHasUnsavedChanges }),
    [user, isAdmin, uploadsReady, adminMode, setAdminMode, hasUnsavedChanges],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

/** Shows its contents as readers see them (admin mode off), e.g. the page editor's Preview. */
export function ReaderPreview({ children }: { children: ReactNode }) {
  const ctx = useContext(AdminContext);
  const value = useMemo(() => (ctx ? { ...ctx, adminMode: false } : null), [ctx]);
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminState {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside <AdminProvider>');
  return ctx;
}
