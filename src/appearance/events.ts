/**
 * Appearance storage keys and cross-component events.
 *
 * Theme selection, light/dark mode and personal preferences each have their
 * own storage key so they can evolve and reset independently.
 */

export const APPEARANCE_PREFS_KEY = 'gitkeep.appearancePrefs';
/** Retired mixed-axis overrides key; read once for density migration only. */
export const LEGACY_APPEARANCE_OVERRIDES_KEY = 'gitkeep.appearanceOverrides';
export const EVT_APPEARANCE_PREFS = 'gitkeep:appearance-prefs-changed';
