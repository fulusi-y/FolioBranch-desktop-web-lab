/**
 * Appearance pack contract.
 *
 * Packs are declarative data. The built-in presets must use this same contract;
 * otherwise the public extension surface is a lie.
 *
 * A pack may only touch the dimensions listed in its capabilities. It never
 * executes JavaScript and it never writes arbitrary CSS into the app shell.
 */

import type { AppearanceDimension } from './tokens';
import type { ComponentId } from './components';
import defaultPreferenceValues from '../defaults.json';

export type ColorId = string;
export type ModeId = 'system' | 'light' | 'dark';
export type TypeId = 'editorial' | 'workbench';
export const DENSITY_IDS = ['comfortable', 'compact'] as const;
export type DensityId = (typeof DENSITY_IDS)[number];
export type ChromeId = 'editorial' | 'workbench';
export type LayoutId = 'editorial' | 'workbench';
export type ElevationId = 'inset' | 'drop';
export type ShapeId = 'sharp' | 'soft' | 'round';

export interface DimensionValues {
  color: ColorId;
  mode: ModeId;
  type: TypeId;
  density: DensityId;
  chrome: ChromeId;
  layout: LayoutId;
  elevation: ElevationId;
  shape: ShapeId;
}

/**
 * A theme manifest owns only the color palette. Reading, density, chrome,
 * layout, elevation and shape have site-wide defaults and independent
 * user overrides; switching the color theme must never change them.
 */
export const THEME_AXES = ['color'] as const;
export type ThemeAxis = (typeof THEME_AXES)[number];

/**
 * Axes a user may override in the personal-preferences layer. Preferences
 * are sparse overrides persisted separately and applied on top of the global
 * site defaults, independent of the active color theme.
 */
export const PREFERENCE_AXES = [
  'type',
  'density',
  'chrome',
  'layout',
  'elevation',
  'shape',
] as const;
export type PreferenceAxis = (typeof PREFERENCE_AXES)[number];

/** Color palette declared by a theme manifest. */
export type ThemeValues = Pick<DimensionValues, ThemeAxis>;

/** Explicit personal choices for preference axes. */
export type PreferenceValues = Pick<DimensionValues, PreferenceAxis>;
export type PreferenceOverrides = Partial<PreferenceValues>;

/**
 * Site-designed micro-tuning defaults. They are shared by every color theme
 * and can only be overridden by explicit user preferences.
 */
export const DEFAULT_PREFERENCE_VALUES = defaultPreferenceValues as PreferenceValues;

/** Complete resolved visual values (color + micro-tuning) written to DOM. */
export type AppearanceValues = Pick<
  DimensionValues,
  'color' | PreferenceAxis
>;

/**
 * Full non-mode dimension surface used by appearance pack compatibility.
 * Theme manifests provide the defaults; preferences may override the
 * non-color personal axes at runtime.
 */
export type PresetValues = Omit<DimensionValues, 'mode'>;

export type VariantSelection = Partial<Record<ComponentId, string>>;

export interface AppearancePreview {
  label: string;
  description: string;
  swatches: readonly string[];
  /** Optional short specimen used by per-axis previews. */
  sample?: string;
}

export interface AppearancePack {
  id: string;
  name: string;
  version: string;
  apiVersion: 1;
  capabilities: readonly AppearanceDimension[];
  values?: Partial<PresetValues>;
  tokens?: Readonly<Record<string, string>>;
  variants?: VariantSelection;
  preview: AppearancePreview;
  /**
   * Accepted for compatibility with older packs, but never injected into the
   * app shell. Only tokens, values, and component variants are applied.
   */
  css?: string;
}

export interface AppearancePackValidation {
  ok: boolean;
  errors: readonly string[];
  warnings: readonly string[];
}
