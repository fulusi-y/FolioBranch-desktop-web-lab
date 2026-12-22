import {
  useCallback,
  useEffect,
  useState,
} from 'react';
import {
  DENSITY_IDS,
  type PreferenceAxis,
  type PreferenceOverrides,
  type PreferenceValues,
} from './contracts/packs';
import {
  APPEARANCE_PREFS_KEY,
  EVT_APPEARANCE_PREFS,
  LEGACY_APPEARANCE_OVERRIDES_KEY,
} from './events';

/**
 * Allowed personal preference values.
 *
 * Preferences are sparse overrides on top of a theme's defaults. The color
 * palette stays theme-owned; light/dark mode lives in `hooks/prefs`.
 */
export const PREFERENCE_AXIS_VALUES: Record<
  PreferenceAxis,
  readonly string[]
> = {
  type: ['editorial', 'workbench'],
  density: DENSITY_IDS,
  chrome: ['editorial', 'workbench'],
  layout: ['editorial', 'workbench'],
  elevation: ['inset', 'drop'],
  shape: ['sharp', 'soft', 'round'],
};

export const PREFERENCE_AXIS_KEYS = Object.keys(
  PREFERENCE_AXIS_VALUES,
) as PreferenceAxis[];

export function isPreferenceAxis(value: string): value is PreferenceAxis {
  return Object.prototype.hasOwnProperty.call(PREFERENCE_AXIS_VALUES, value);
}

export function isPreferenceValue<K extends PreferenceAxis>(
  key: K,
  value: unknown,
): value is PreferenceValues[K] {
  return (
    typeof value === 'string' &&
    (PREFERENCE_AXIS_VALUES[key] as readonly string[]).includes(value)
  );
}

/** Drop unknown axes and invalid values from persisted or migrated data. */
export function sanitizePreferenceOverrides(
  input: unknown,
): PreferenceOverrides {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const clean: PreferenceOverrides = {};
  for (const [rawKey, value] of Object.entries(input)) {
    if (!isPreferenceAxis(rawKey) || !isPreferenceValue(rawKey, value)) {
      continue;
    }
    (clean as Record<string, string>)[rawKey] = value;
  }
  return clean;
}

function readOverrides(key: string): PreferenceOverrides {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    return sanitizePreferenceOverrides(JSON.parse(raw));
  } catch {
    return {};
  }
}

/**
 * Load personal preference overrides.
 *
 * New storage wins over the retired mixed `gitkeep.appearanceOverrides` blob;
 * legacy values are merged only as a compatibility fallback until migration
 * cleans the old key.
 */
export function loadAppearancePreferences(): PreferenceOverrides {
  if (typeof localStorage === 'undefined') return {};
  return {
    ...readOverrides(LEGACY_APPEARANCE_OVERRIDES_KEY),
    ...readOverrides(APPEARANCE_PREFS_KEY),
  };
}

export function saveAppearancePreferences(overrides: PreferenceOverrides): void {
  try {
    const clean = sanitizePreferenceOverrides(overrides);
    if (Object.keys(clean).length === 0) {
      localStorage.removeItem(APPEARANCE_PREFS_KEY);
    } else {
      localStorage.setItem(APPEARANCE_PREFS_KEY, JSON.stringify(clean));
    }
  } catch {
    // Storage failures only affect persistence, not the current session.
  }
}

/**
 * Run once at boot: move valid preference axes out of the retired mixed
 * overrides blob into the dedicated preferences key, then remove the old blob.
 */
export function migrateLegacyAppearancePreferences(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (localStorage.getItem(LEGACY_APPEARANCE_OVERRIDES_KEY) === null) return;
    const merged = loadAppearancePreferences();
    saveAppearancePreferences(merged);
    localStorage.removeItem(LEGACY_APPEARANCE_OVERRIDES_KEY);
  } catch {
    // ignore
  }
}

export function resetAppearancePreferences(): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(APPEARANCE_PREFS_KEY);
      localStorage.removeItem(LEGACY_APPEARANCE_OVERRIDES_KEY);
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVT_APPEARANCE_PREFS, { detail: {} }));
  }
}

export function useAppearancePreferences(): {
  preferences: PreferenceOverrides;
  setPreference: (key: PreferenceAxis, value: string | null) => void;
  resetPreferences: () => void;
} {
  const [preferences, setPreferencesState] = useState<PreferenceOverrides>(
    loadAppearancePreferences,
  );

  useEffect(() => {
    const sync = () => setPreferencesState(loadAppearancePreferences());
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === APPEARANCE_PREFS_KEY ||
        event.key === LEGACY_APPEARANCE_OVERRIDES_KEY
      ) {
        sync();
      }
    };
    window.addEventListener(EVT_APPEARANCE_PREFS, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVT_APPEARANCE_PREFS, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setPreference = useCallback((key: PreferenceAxis, value: string | null) => {
    if (!isPreferenceAxis(key)) return;
    const next: PreferenceOverrides = { ...loadAppearancePreferences() };
    if (value === null) {
      delete next[key];
    } else if (isPreferenceValue(key, value)) {
      (next as Record<string, string>)[key] = value;
    } else {
      return;
    }
    saveAppearancePreferences(next);
    setPreferencesState(next);
    window.dispatchEvent(
      new CustomEvent(EVT_APPEARANCE_PREFS, { detail: next }),
    );
  }, []);

  const resetPreferences = useCallback(() => {
    resetAppearancePreferences();
    setPreferencesState({});
  }, []);

  return { preferences, setPreference, resetPreferences };
}
