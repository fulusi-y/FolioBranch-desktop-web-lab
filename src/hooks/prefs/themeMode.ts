import { useCallback, useEffect, useState } from 'react';
import { applyNativeWindowTheme } from '../../lib/windowTheme';
import { EVT_THEME_MODE, KEY_THEME_MODE } from './prefsConstants';
import type { ThemeMode } from './prefsTypes';

// ---------- Theme Mode (light / dark / system) ----------
export function loadThemeMode(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY_THEME_MODE);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
    return 'system';
  } catch {
    return 'system';
  }
}

export function applyThemeMode(mode: ThemeMode): boolean {
  const isDark =
    mode === 'dark' ||
    (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', isDark);
  applyNativeWindowTheme(isDark);
  return isDark;
}

export function useThemeMode(): {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleQuick: () => void;
} {
  const [mode, setModeState] = useState<ThemeMode>(() => loadThemeMode());
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  useEffect(() => {
    setIsDark(applyThemeMode(mode));
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMq = () => {
      if (loadThemeMode() === 'system') {
        setIsDark(applyThemeMode('system'));
      }
    };
    const onEvt = () => {
      const m = loadThemeMode();
      setModeState(m);
      setIsDark(applyThemeMode(m));
    };
    mq.addEventListener('change', onMq);
    window.addEventListener(EVT_THEME_MODE, onEvt);
    return () => {
      mq.removeEventListener('change', onMq);
      window.removeEventListener(EVT_THEME_MODE, onEvt);
    };
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    try {
      localStorage.setItem(KEY_THEME_MODE, next);
    } catch {
      // ignore
    }
    setModeState(next);
    setIsDark(applyThemeMode(next));
    window.dispatchEvent(new CustomEvent(EVT_THEME_MODE, { detail: next }));
  }, []);

  const toggleQuick = useCallback(() => {
    setMode(isDark ? 'light' : 'dark');
  }, [isDark, setMode]);

  return { mode, isDark, setMode, toggleQuick };
}
