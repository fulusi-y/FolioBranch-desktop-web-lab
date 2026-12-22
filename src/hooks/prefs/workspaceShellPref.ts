import { useCallback, useEffect, useState } from 'react';
import { EVT_SHELL, KEY_SHELL } from './prefsConstants';

// ---------- Workspace Shell Pref (pluggable workbench paradigm) ----------
export function loadWorkspaceShellPref(): string {
  try {
    return localStorage.getItem(KEY_SHELL) || 'tabs';
  } catch {
    return 'tabs';
  }
}

export function saveWorkspaceShellPref(id: string): void {
  try {
    localStorage.setItem(KEY_SHELL, id);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(EVT_SHELL, { detail: id }));
}

export function useWorkspaceShellPref(): [string, (id: string) => void] {
  const [shellId, setShellId] = useState<string>(() => loadWorkspaceShellPref());

  useEffect(() => {
    const handler = () => setShellId(loadWorkspaceShellPref());
    window.addEventListener(EVT_SHELL, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(EVT_SHELL, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const update = useCallback((id: string) => {
    saveWorkspaceShellPref(id);
    setShellId(id);
  }, []);

  return [shellId, update];
}
