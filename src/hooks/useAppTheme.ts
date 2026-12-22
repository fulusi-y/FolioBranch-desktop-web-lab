import { useCallback, useEffect, useState } from 'react';
import {
  EVT_APP_THEME,
  loadAppTheme,
  saveAppTheme,
  type AppThemeId,
} from '../lib/appTheme';

/**
 * Theme preference state.
 *
 * DOM application is owned by AppearanceProvider, which applies the complete
 * theme manifest. Keeping writes out of this hook prevents a stale preset
 * write from racing the provider's layout effect.
 */
export function useAppTheme(): {
  theme: AppThemeId;
  setTheme: (theme: AppThemeId) => void;
} {
  const [theme, setThemeState] = useState<AppThemeId>(() => loadAppTheme());

  useEffect(() => {
    const sync = () => {
      setThemeState(loadAppTheme());
    };
    window.addEventListener(EVT_APP_THEME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT_APP_THEME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const setTheme = useCallback((next: AppThemeId) => {
    saveAppTheme(next);
    setThemeState(next);
  }, []);

  return { theme, setTheme };
}
