import { useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { PersistedLayout } from '../usePrefs';

interface UseWorkspaceShortcutsOptions {
  setCommandOpen: Dispatch<SetStateAction<boolean>>;
  setLayout: Dispatch<SetStateAction<PersistedLayout>>;
  setZenMode: Dispatch<SetStateAction<boolean>>;
}

export function useWorkspaceShortcuts({
  setCommandOpen,
  setLayout,
  setZenMode,
}: UseWorkspaceShortcutsOptions) {
  // Global keyboard shortcuts: Cmd+K, Cmd+\, Cmd+.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setLayout((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
      } else if ((e.metaKey || e.ctrlKey) && e.key === '.') {
        e.preventDefault();
        setZenMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
