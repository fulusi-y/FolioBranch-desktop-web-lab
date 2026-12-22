import React, {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
} from 'react';
import { useAppTheme } from '../hooks/useAppTheme';
import {
  DEFAULT_PREFERENCE_VALUES,
  type AppearanceValues,
  type PreferenceAxis,
  type PreferenceOverrides,
  type PreferenceValues,
} from './contracts/packs';
import { applyAppearanceValues, resolveAppearanceValues } from './apply';
import {
  DEFAULT_PRESET,
  PRESET_VALUES,
  isPresetId,
  type PresetId,
} from './presets';
import { useAppearancePreferences } from './preferences';

export interface AppearanceValue extends AppearanceValues {
  preset: PresetId;
  /** Site-designed micro-tuning defaults shared by every color theme. */
  defaults: PreferenceValues;
  /** Sparse per-axis overrides stored independently from the theme. */
  preferences: PreferenceOverrides;
  /** Selecting a theme replaces only the color palette. */
  setPreset: (preset: PresetId) => void;
  /** Set or clear (null) one personal preference override. */
  setPreference: (key: PreferenceAxis, value: string | null) => void;
  resetPreferences: () => void;
}

const noop = () => {};

const FALLBACK: AppearanceValue = {
  preset: DEFAULT_PRESET,
  defaults: DEFAULT_PREFERENCE_VALUES,
  ...resolveAppearanceValues(PRESET_VALUES[DEFAULT_PRESET], {}),
  preferences: {},
  setPreset: noop,
  setPreference: noop,
  resetPreferences: noop,
};

const AppearanceContext = createContext<AppearanceValue>(FALLBACK);

/**
 * Appearance runtime.
 *
 * Composes two independent state sources at the DOM boundary:
 *   theme id  -> color palette from its manifest (color tokens only)
 *   micro-tuning -> global site defaults + sparse personal preference overrides
 *
 * Switching a theme never writes or clears micro-tuning values; clearing
 * preferences restores the site defaults without changing the color theme.
 */
export const AppearanceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { theme, setTheme } = useAppTheme();
  const preset = isPresetId(theme) ? theme : DEFAULT_PRESET;
  const themeColorValues = PRESET_VALUES[preset];
  const { preferences, setPreference, resetPreferences } =
    useAppearancePreferences();

  const resolved = useMemo(
    () => resolveAppearanceValues(themeColorValues, preferences),
    [themeColorValues, preferences],
  );

  useLayoutEffect(() => {
    applyAppearanceValues(resolved);
  }, [resolved]);

  const setPreset = useCallback(
    (next: PresetId) => {
      if (isPresetId(next)) setTheme(next);
    },
    [setTheme],
  );

  const value = useMemo<AppearanceValue>(
    () => ({
      preset,
      defaults: DEFAULT_PREFERENCE_VALUES,
      ...resolved,
      preferences,
      setPreset,
      setPreference,
      resetPreferences,
    }),
    [
      preset,
      resolved,
      preferences,
      setPreset,
      setPreference,
      resetPreferences,
    ],
  );

  return (
    <AppearanceContext.Provider value={value}>
      {children}
    </AppearanceContext.Provider>
  );
};

export function useAppearance(): AppearanceValue {
  return useContext(AppearanceContext);
}
