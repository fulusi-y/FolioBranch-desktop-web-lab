import type {
  PresetValues,
  VariantSelection,
} from '../../appearance/contracts/packs';
import type { ExtensionManifest } from './manifest';

export interface AppearanceExtension extends ExtensionManifest {
  type: 'appearance';
  values?: Partial<PresetValues>;
  tokens?: Record<string, string>;
  variants?: VariantSelection;
  /**
   * Accepted for compatibility with older packs, but never injected. Packs
   * can only contribute tokens, values, and component variants.
   */
  css?: string;
}
