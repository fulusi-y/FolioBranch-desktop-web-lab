import { recordExtensionAudit } from '../../host/audit';
import {
  installAppearanceExtensionJson,
  LEGACY_APPEARANCE_PACKS_KEY,
} from './appearancePackCore';

/**
 * Moves packs persisted by the pre-host registry into the extension store.
 * Failed entries stay in the legacy key so a malformed pack is not silently
 * deleted.
 */
export function migrateLegacyAppearancePacks(): string[] {
  if (typeof localStorage === 'undefined') return [];

  let raw: string | null = null;
  try {
    raw = localStorage.getItem(LEGACY_APPEARANCE_PACKS_KEY);
  } catch {
    return [];
  }
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return ['旧外观包存储无法解析，已保留原始数据。'];
  }
  if (!Array.isArray(parsed)) {
    return ['旧外观包存储格式异常，已保留原始数据。'];
  }

  const failed: unknown[] = [];
  const errors: string[] = [];
  for (const entry of parsed) {
    const result = installAppearanceExtensionJson(JSON.stringify(entry));
    if (!result.ok) {
      failed.push(entry);
      errors.push(...result.errors);
    }
  }

  try {
    if (failed.length > 0) {
      localStorage.setItem(
        LEGACY_APPEARANCE_PACKS_KEY,
        JSON.stringify(failed),
      );
    } else {
      localStorage.removeItem(LEGACY_APPEARANCE_PACKS_KEY);
    }
  } catch {
    // A failed cleanup only means the migration is retried next boot.
  }

  const migrated = parsed.length - failed.length;
  if (migrated > 0) {
    recordExtensionAudit({
      action: 'migrate',
      extensionId: 'legacy.appearance-packs',
      extensionName: '旧外观包迁移',
      source: 'local',
      detail: `${migrated} 个外观包`,
    });
  }

  return errors;
}
