import { applyThemePreset } from '../appearance/apply';
import {
  PRESET_IDS,
  PRESET_META,
  isPresetId,
  type PresetId,
} from '../appearance/presets';

export type AppThemeId = PresetId;

export const APP_THEME_KEY = 'gitkeep.appTheme';
export const EVT_APP_THEME = 'gitkeep:app-theme-changed';

export interface AppThemeOption {
  id: AppThemeId;
  label: string;
  description: string;
  persona: string;
  tier: import('../appearance/presets').PresetMeta['tier'];
  featured: boolean;
  artwork: import('../appearance/contracts/themes').ThemeArtwork;
}

export const APP_THEMES: AppThemeOption[] = PRESET_IDS.map((id) => ({
  id,
  label: PRESET_META[id].label,
  description: PRESET_META[id].description,
  persona: PRESET_META[id].persona,
  tier: PRESET_META[id].tier,
  featured: PRESET_META[id].featured,
  artwork: PRESET_META[id].artwork,
}));

export function isAppThemeId(value: unknown): value is AppThemeId {
  return isPresetId(value);
}

export function loadAppTheme(): AppThemeId {
  try {
    const value = localStorage.getItem(APP_THEME_KEY);
    return isAppThemeId(value) ? value : 'folio';
  } catch {
    return 'folio';
  }
}

export function applyAppTheme(theme: AppThemeId): void {
  applyThemePreset(theme);
}

export function saveAppTheme(theme: AppThemeId): void {
  try {
    localStorage.setItem(APP_THEME_KEY, theme);
  } catch {
    // Ignore storage failures; AppearanceProvider still applies the in-memory state.
  }
  // AppearanceProvider owns the theme DOM write; personal preferences are
  // applied by their own runtime and are not touched by theme switching.
  window.dispatchEvent(new CustomEvent(EVT_APP_THEME, { detail: theme }));
}
