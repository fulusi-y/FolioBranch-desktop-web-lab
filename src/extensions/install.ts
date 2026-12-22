import type { ExtensionValidation } from './contracts/common';
import type { ExtensionManifest } from './contracts/manifest';
import type { InstallExtensionOptions } from './host/lifecycle';
import { installExtension } from './host/lifecycle';
import { validateExtension } from './host/registry';
import {
  installAppearanceExtensionJson,
  parseAppearanceExtensionJson,
} from './packs/appearance/adapter';

export interface ExtensionInspectionResult extends ExtensionValidation {
  manifest?: ExtensionManifest;
}

export interface ExtensionInstallResult extends ExtensionInspectionResult {
  id?: string;
  name?: string;
  type?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isLegacyAppearance(value: Record<string, unknown>): boolean {
  return (
    value.type === undefined &&
    isRecord(value.preview) &&
    typeof value.preview.label === 'string'
  );
}

/**
 * Validates a local extension JSON without installing it. The pack manager uses
 * this to show the declared permissions before the user grants them.
 */
export function inspectExtensionJson(
  text: string,
): ExtensionInspectionResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      errors: ['扩展包不是合法 JSON。'],
      warnings: [],
    };
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      errors: ['扩展包必须是 JSON 对象。'],
      warnings: [],
    };
  }

  if (parsed.type === 'appearance' || isLegacyAppearance(parsed)) {
    const result = parseAppearanceExtensionJson(text);
    return {
      ok: result.ok,
      errors: result.errors,
      warnings: result.warnings,
      manifest: result.extension,
    };
  }

  const validation = validateExtension(parsed);
  return {
    ...validation,
    manifest: validation.ok
      ? (parsed as unknown as ExtensionManifest)
      : undefined,
  };
}

/**
 * Installs a local extension from JSON. Legacy appearance packs without a
 * `type` field keep working through the appearance adapter; content, view, and
 * AI packs use the versioned generic manifest.
 */
export function installExtensionJson(
  text: string,
  options: InstallExtensionOptions = {},
): ExtensionInstallResult {
  const inspection = inspectExtensionJson(text);
  if (!inspection.ok || !inspection.manifest) {
    return {
      ok: false,
      errors: inspection.errors,
      warnings: inspection.warnings,
    };
  }

  const manifest = inspection.manifest;
  if (manifest.type === 'appearance') {
    const result = installAppearanceExtensionJson(
      text,
      options.grantedPermissions ?? [],
      options.source === 'marketplace' ? 'marketplace' : 'local',
    );
    return { ...result, type: 'appearance' };
  }

  const installed = installExtension(manifest, {
    ...options,
    source: options.source === 'marketplace' ? 'marketplace' : 'local',
  });
  if (!installed.ok) return installed;

  return {
    ok: true,
    errors: [],
    warnings: installed.warnings,
    id: installed.record?.manifest.id,
    name:
      installed.record?.manifest.preview.label ??
      installed.record?.manifest.name,
    type: installed.record?.manifest.type,
    manifest: installed.record?.manifest,
  };
}
