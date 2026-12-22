/**
 * Core business component contracts.
 *
 * Only components that carry the product's identity or layout are listed here.
 * Everything else consumes semantic tokens and does not need a plugin surface.
 *
 * A variant is a named, coherent component form. It may be selected by a
 * preset, a pack, a page context, or (for a curated subset) by the user.
 */

export type ComponentId =
  | 'note-card'
  | 'memo-composer'
  | 'tabs'
  | 'search'
  | 'toggle'
  | 'select'
  | 'settings-row'
  | 'nav-item'
  | 'memo-layout'
  | 'portal'
  | 'timeline'
  | 'editor-sheet';

export interface VariantSpec {
  description: string;
}

export interface ComponentContract {
  id: ComponentId;
  apiVersion: 1;
  variants: Readonly<Record<string, VariantSpec>>;
  sizes?: Readonly<Record<string, string>>;
  tones?: Readonly<Record<string, string>>;
  slots: readonly string[];
  /** Semantic tokens this component is allowed to consume. */
  tokens: readonly string[];
}
