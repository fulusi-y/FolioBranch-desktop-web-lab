import { OFFICIAL_CATALOG } from './official';
import type { ExtensionCatalogEntry, ExtensionCatalogSource } from './types';

export * from './types';
export { OFFICIAL_CATALOG };

export function listCatalogEntries(
  source?: ExtensionCatalogSource,
): ExtensionCatalogEntry[] {
  return source
    ? OFFICIAL_CATALOG.filter((entry) => entry.source === source)
    : [...OFFICIAL_CATALOG];
}

export function getCatalogEntry(
  id: string,
): ExtensionCatalogEntry | undefined {
  return OFFICIAL_CATALOG.find((entry) => entry.manifest.id === id);
}
