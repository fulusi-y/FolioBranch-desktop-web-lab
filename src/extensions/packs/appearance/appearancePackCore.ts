import type {
  AppearancePack,
  PresetValues,
  VariantSelection,
} from '../../../appearance/contracts/packs';
import type { AppearanceDimension } from '../../../appearance/contracts/tokens';
import { validateAppearancePack } from '../../../appearance/registry';
import type { AppearanceExtension } from '../../contracts/appearance';
import type { ExtensionPermission } from '../../contracts/permissions';
import { validateExtension } from '../../host/registry';
import { installExtension } from '../../host/lifecycle';

export const APPEARANCE_EXTENSION_PREFIX = 'com.foliobranch.appearance.';
export const LEGACY_APPEARANCE_PACKS_KEY = 'gitkeep.appearancePacks';

export interface AppearanceParseResult {
  ok: boolean;
  extension?: AppearanceExtension;
  errors: string[];
  warnings: string[];
}

export interface AppearanceInstallResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  id?: string;
  name?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function appearanceExtensionId(packId: string): string {
  return `${APPEARANCE_EXTENSION_PREFIX}${packId}`;
}

export function appearancePackId(extensionId: string): string {
  return extensionId.startsWith(APPEARANCE_EXTENSION_PREFIX)
    ? extensionId.slice(APPEARANCE_EXTENSION_PREFIX.length)
    : extensionId;
}

export function toAppearanceExtension(
  pack: AppearancePack,
): AppearanceExtension {
  return {
    id: appearanceExtensionId(pack.id),
    type: 'appearance',
    name: pack.name,
    version: pack.version,
    apiVersion: 1,
    description: pack.preview.description,
    capabilities: [...pack.capabilities],
    permissions: [],
    preview: {
      label: pack.preview.label,
      description: pack.preview.description,
    },
    values: { ...(pack.values as Partial<PresetValues>) },
    tokens: { ...pack.tokens },
    variants: { ...(pack.variants as VariantSelection) },
    css: pack.css,
  };
}

export function toAppearancePack(
  extension: AppearanceExtension,
): AppearancePack {
  return {
    id: appearancePackId(extension.id),
    name: extension.name,
    version: extension.version,
    apiVersion: 1,
    capabilities: extension.capabilities as AppearanceDimension[],
    values: extension.values,
    tokens: extension.tokens,
    variants: extension.variants,
    preview: {
      label: extension.preview.label ?? extension.name,
      description: extension.preview.description,
      swatches: [],
    },
    css: extension.css,
  };
}

function normalizeAppearanceExtension(
  value: unknown,
): { ok: true; extension: AppearanceExtension } | { ok: false; errors: string[] } {
  if (!isRecord(value)) {
    return { ok: false, errors: ['外观包必须是 JSON 对象。'] };
  }
  if (value.type !== undefined && value.type !== 'appearance') {
    return { ok: false, errors: ['不是 appearance 类型的扩展。'] };
  }
  if (value.type === 'appearance') {
    return { ok: true, extension: value as unknown as AppearanceExtension };
  }

  // Legacy appearance pack JSON: the public import format before the generic
  // manifest existed. It is adapted, not rejected.
  if (!isRecord(value.preview) || typeof value.preview.label !== 'string') {
    return {
      ok: false,
      errors: ['缺少 preview.label，无法识别为外观包。'],
    };
  }
  return {
    ok: true,
    extension: toAppearanceExtension(value as unknown as AppearancePack),
  };
}

/**
 * Validates either a legacy `AppearancePack` or a versioned
 * `AppearanceExtension` without installing it. Used by the permission review
 * flow before the user commits.
 */
export function parseAppearanceExtensionJson(
  text: string,
): AppearanceParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['外观包不是合法 JSON。'], warnings: [] };
  }

  const normalized = normalizeAppearanceExtension(parsed);
  if (!normalized.ok) {
    return { ok: false, errors: normalized.errors, warnings: [] };
  }

  const extension = normalized.extension;
  const hostValidation = validateExtension(extension);
  if (!hostValidation.ok) {
    return {
      ok: false,
      errors: hostValidation.errors,
      warnings: hostValidation.warnings,
    };
  }

  const packValidation = validateAppearancePack(toAppearancePack(extension));
  if (!packValidation.ok) {
    return {
      ok: false,
      errors: [...packValidation.errors],
      warnings: [...packValidation.warnings],
    };
  }

  return {
    ok: true,
    extension,
    errors: [],
    warnings: [...packValidation.warnings],
  };
}

/**
 * Installs a validated appearance extension. Permissions are explicit so the
 * caller can pass exactly what the user approved.
 */
export function installAppearanceExtensionJson(
  text: string,
  grantedPermissions: ExtensionPermission[] = [],
  source: 'local' | 'marketplace' = 'local',
): AppearanceInstallResult {
  const parsed = parseAppearanceExtensionJson(text);
  if (!parsed.ok || !parsed.extension) {
    return {
      ok: false,
      errors: parsed.errors,
      warnings: parsed.warnings,
    };
  }

  const installed = installExtension(parsed.extension, {
    source,
    grantedPermissions,
  });
  if (!installed.ok) {
    return {
      ok: false,
      errors: installed.errors,
      warnings: installed.warnings,
    };
  }

  return {
    ok: true,
    errors: [],
    warnings: [...parsed.warnings, ...installed.warnings],
    id: parsed.extension.id,
    name:
      parsed.extension.preview.label ??
      parsed.extension.name,
  };
}
