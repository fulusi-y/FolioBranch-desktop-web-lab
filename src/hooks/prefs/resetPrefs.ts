import { resetAppearancePreferences } from '../../appearance/preferences';
import { api } from '../../lib/api';
import { EVT_APP_THEME, APP_THEME_KEY } from '../../lib/appTheme';
import { clearInsertRecents } from '../../lib/insertRecents';
import {
  DEFAULT_PREFS,
  EVT_CAPTURE,
  EVT_LAYOUT_RESET,
  EVT_PREFS,
  EVT_SHELL,
  EVT_THEME_MODE,
  KEY_CAPTURE_SURFACE,
  KEY_EDITOR_PREFS,
  KEY_LAYOUT,
  KEY_PREFS,
  KEY_SHELL,
  KEY_THEME_MODE,
} from './prefsConstants';
import { applyThemeMode } from './themeMode';

// ---------- Reset Presentation Prefs ----------
export function resetAllPresentationPrefs(): void {
  try {
    localStorage.removeItem(KEY_PREFS);
    localStorage.removeItem(KEY_EDITOR_PREFS);
    localStorage.removeItem(KEY_CAPTURE_SURFACE);
    localStorage.removeItem(KEY_SHELL);
    localStorage.removeItem(KEY_LAYOUT);
    localStorage.removeItem(APP_THEME_KEY);
    clearInsertRecents();
    localStorage.setItem(KEY_THEME_MODE, 'system');
  } catch {
    // ignore
  }
  applyThemeMode('system');
  resetAppearancePreferences();
  api
    .updateAppState({
      iconPack: DEFAULT_PREFS.iconPack,
      showRailLabels: DEFAULT_PREFS.showRailLabels,
    })
    .catch(() => {});
  window.dispatchEvent(new CustomEvent(EVT_PREFS));
  window.dispatchEvent(new CustomEvent(EVT_CAPTURE));
  window.dispatchEvent(new CustomEvent(EVT_SHELL));
  window.dispatchEvent(new CustomEvent(EVT_THEME_MODE));
  window.dispatchEvent(new CustomEvent(EVT_LAYOUT_RESET));
  window.dispatchEvent(new CustomEvent(EVT_APP_THEME, { detail: 'folio' }));
}
