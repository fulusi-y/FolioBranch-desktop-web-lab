import type { MdThemeDefinition } from './mdThemeTypes';

const LEGACY_THEME_MAP: Record<string, string> = {
  clean: 'paper',
  sepia: 'newsprint',
  reading: 'newsprint',
};

const registry: MdThemeDefinition[] = [];

export function registerMdTheme(def: MdThemeDefinition): void {
  const idx = registry.findIndex((item) => item.id === def.id);
  if (idx >= 0) {
    registry[idx] = def;
  } else {
    registry.push(def);
  }
}

export function listMdThemes(): MdThemeDefinition[] {
  return [...registry];
}

export function normalizeMdThemeId(id: string): string {
  return LEGACY_THEME_MAP[id] ?? id;
}

export function mdThemeOf(id: string): MdThemeDefinition {
  const normalized = normalizeMdThemeId(id);
  return registry.find((t) => t.id === normalized) ?? registry[0];
}
