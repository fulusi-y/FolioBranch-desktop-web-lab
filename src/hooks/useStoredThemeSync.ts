import { useEffect } from 'react';
import { loadThemeMode } from './usePrefs';

/**
 * Resolve the saved light/dark mode into the `.dark` class on <html>, matching
 * the pre-hydration logic in public/theme-init.js. Used by auxiliary desktop
 * windows (memo widget, tray menu) that do not mount the full App tree.
 */
export function applyStoredDarkMode(): void {
  const mode = loadThemeMode();
  const isDark =
    mode === 'dark' ||
    (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', isDark);
}

/**
 * Keep an auxiliary desktop window's light/dark mode in sync when the main
 * window writes preferences or the OS color scheme changes.
 */
export function useStoredThemeSync(): void {
  useEffect(() => {
    applyStoredDarkMode();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith('gitkeep.')) applyStoredDarkMode();
    };
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onMedia = () => {
      if (loadThemeMode() === 'system') applyStoredDarkMode();
    };
    window.addEventListener('storage', onStorage);
    media.addEventListener('change', onMedia);
    return () => {
      window.removeEventListener('storage', onStorage);
      media.removeEventListener('change', onMedia);
    };
  }, []);
}
