import type { ExtensionManifest } from '../contracts/manifest';

export type ExtensionCatalogSource = 'official' | 'community';

export interface ExtensionCatalogEntry {
  manifest: ExtensionManifest;
  source: ExtensionCatalogSource;
  category: string;
  tags: string[];
  featured?: boolean;
}
