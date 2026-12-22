import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { AppStateDTO, IconPackId } from '../../lib/gitkeep';
import {
  DEFAULT_PREFS,
  EVT_PREFS,
  KEY_PREFS,
  LEGACY_THEME_MAP,
  VALID_ICON_PACKS,
} from './prefsConstants';
import type { GitKeepPrefs } from './prefsTypes';

// ---------- Prefs (mdTheme + mdCustomCss) ----------
export function loadPrefs(): GitKeepPrefs {
  try {
    const raw = localStorage.getItem(KEY_PREFS);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    const rawTheme = typeof parsed?.mdTheme === 'string' && parsed.mdTheme ? parsed.mdTheme : DEFAULT_PREFS.mdTheme;
    const rawPack = parsed?.iconPack;
    const iconPack: IconPackId = VALID_ICON_PACKS.has(rawPack) ? rawPack : DEFAULT_PREFS.iconPack;
    return {
      mdTheme: LEGACY_THEME_MAP[rawTheme] ?? rawTheme,
      mdCustomCss: typeof parsed?.mdCustomCss === 'string' ? parsed.mdCustomCss : DEFAULT_PREFS.mdCustomCss,
      sourceSplitDefault: Boolean(parsed?.sourceSplitDefault),
      iconPack,
      showRailLabels: typeof parsed?.showRailLabels === 'boolean' ? parsed.showRailLabels : DEFAULT_PREFS.showRailLabels,
      showThemeArtwork: typeof parsed?.showThemeArtwork === 'boolean' ? parsed.showThemeArtwork : DEFAULT_PREFS.showThemeArtwork,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(partial: Partial<GitKeepPrefs>): GitKeepPrefs {
  const next = { ...loadPrefs(), ...partial };
  try {
    localStorage.setItem(KEY_PREFS, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(EVT_PREFS, { detail: next }));
  return next;
}

export function syncPrefsFromAppState(state: AppStateDTO): void {
  savePrefs({
    iconPack: VALID_ICON_PACKS.has(state.iconPack) ? state.iconPack : DEFAULT_PREFS.iconPack,
    showRailLabels: Boolean(state.showRailLabels),
  });
}

export function usePrefs(): [GitKeepPrefs, (partial: Partial<GitKeepPrefs>) => void] {
  const [prefs, setPrefs] = useState<GitKeepPrefs>(() => loadPrefs());

  useEffect(() => {
    const handler = () => setPrefs(loadPrefs());
    window.addEventListener(EVT_PREFS, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(EVT_PREFS, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const update = useCallback((partial: Partial<GitKeepPrefs>) => {
    const next = savePrefs(partial);
    setPrefs(next);
    const remotePatch: { iconPack?: IconPackId; showRailLabels?: boolean } = {};
    if (partial.iconPack !== undefined) remotePatch.iconPack = next.iconPack;
    if (partial.showRailLabels !== undefined) remotePatch.showRailLabels = next.showRailLabels;
    if (Object.keys(remotePatch).length > 0) {
      api.updateAppState(remotePatch).catch(() => {});
    }
  }, []);

  return [prefs, update];
}

export function useIconPackPref(): [IconPackId, (pack: IconPackId) => void] {
  const [prefs, updatePrefs] = usePrefs();
  const setPack = useCallback((pack: IconPackId) => updatePrefs({ iconPack: pack }), [updatePrefs]);
  return [prefs.iconPack, setPack];
}

export function useRailLabelsPref(): [boolean, (show: boolean) => void] {
  const [prefs, updatePrefs] = usePrefs();
  const setShow = useCallback((show: boolean) => updatePrefs({ showRailLabels: show }), [updatePrefs]);
  return [prefs.showRailLabels, setShow];
}

export function useThemeArtworkPref(): [boolean, (show: boolean) => void] {
  const [prefs, updatePrefs] = usePrefs();
  const setShow = useCallback((show: boolean) => updatePrefs({ showThemeArtwork: show }), [updatePrefs]);
  return [prefs.showThemeArtwork, setShow];
}
