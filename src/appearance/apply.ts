import {
  DEFAULT_PREFERENCE_VALUES,
  type AppearanceValues,
  type PreferenceOverrides,
  type ThemeValues,
} from './contracts/packs';
import { isPreferenceAxis, isPreferenceValue } from './preferences';
import { PRESET_VALUES, type PresetId } from './presets';

/**
 * Resolve effective appearance values: color from the active theme palette,
 * micro-tuning tokens from the site defaults plus explicit personal
 * overrides. Theme switching only changes `color`.
 */
export function resolveAppearanceValues(
  theme: ThemeValues,
  overrides: PreferenceOverrides = {},
): AppearanceValues {
  const resolved: AppearanceValues = {
    color: theme.color,
    ...DEFAULT_PREFERENCE_VALUES,
  };
  for (const [rawKey, value] of Object.entries(overrides)) {
    if (!isPreferenceAxis(rawKey) || value === undefined) continue;
    if (isPreferenceValue(rawKey, value)) {
      (resolved as Record<string, unknown>)[rawKey] = value;
    }
  }
  return resolved;
}

/**
 * DOM attributes for a resolved appearance. Color comes from the theme
 * palette; the six micro-tuning attributes come from global defaults and
 * personal overrides. Both live behind this single attribute contract.
 */
export function appearanceAttrsForValues(
  values: AppearanceValues,
): Record<string, string> {
  return {
    'data-color': values.color,
    'data-chrome': values.chrome,
    'data-layout': values.layout,
    'data-type': values.type,
    'data-density': values.density,
    'data-elevation': values.elevation,
    'data-shape': values.shape,
  };
}

/**
 * Candidate theme attributes for previews: only the color palette changes;
 * micro-tuning tokens are inherited from the active appearance so previews
 * match what switching color actually does.
 */
export function themeAttrs(preset: PresetId): Record<string, string> {
  return { 'data-color': PRESET_VALUES[preset].color };
}

/** Single DOM write point for a fully resolved appearance. */
export function applyAppearanceValues(values: AppearanceValues): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  for (const [key, value] of Object.entries(appearanceAttrsForValues(values))) {
    root.setAttribute(key, value);
  }
}

/** Apply only one color palette without touching micro-tuning attributes. */
export function applyThemePreset(preset: PresetId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute(
    'data-color',
    PRESET_VALUES[preset].color,
  );
}
