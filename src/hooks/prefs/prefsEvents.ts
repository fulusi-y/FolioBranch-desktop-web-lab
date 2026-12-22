import {
  EVT_DATA_CHANGED,
  EVT_OPEN_SETTINGS,
  EVT_OPEN_SPACE,
} from './prefsConstants';
import type { MainNavView, SettingsSection } from './prefsTypes';

// ---------- Cross-component helpers ----------
export function dispatchOpenSettings(section: SettingsSection = 'general'): void {
  window.dispatchEvent(new CustomEvent(EVT_OPEN_SETTINGS, { detail: { section } }));
}

export function dispatchOpenSpace(view: MainNavView): void {
  window.dispatchEvent(new CustomEvent(EVT_OPEN_SPACE, { detail: view }));
}

export function dispatchDataChanged(): void {
  window.dispatchEvent(new CustomEvent(EVT_DATA_CHANGED));
}
