import type { AppearancePack } from '../../../appearance/contracts/packs';
import {
  listAppearancePacks,
  registerAppearancePack,
  unregisterAppearancePack,
  validateAppearancePack,
} from '../../../appearance/registry';
import type { AppearanceExtension } from '../../contracts/appearance';
import { listActiveExtensions } from '../../host/lifecycle';
import { toAppearancePack } from './adapter';

export interface AppearanceRuntimeReport {
  registered: number;
  removed: number;
  errors: string[];
}

/**
 * Projects enabled appearance extensions into the appearance runtime.
 *
 * The host owns installation and enablement. The appearance registry only
 * applies the packs it is given and builds the dimension/pack indexes.
 */
export function syncAppearanceRuntime(): AppearanceRuntimeReport {
  const desired = new Map<string, AppearancePack>();
  const errors: string[] = [];

  for (const record of listActiveExtensions('appearance')) {
    const pack = toAppearancePack(
      record.manifest as AppearanceExtension,
    );
    if (desired.has(pack.id)) {
      errors.push(`外观包 id 冲突：${pack.id}。`);
      continue;
    }

    const validation = validateAppearancePack(pack);
    if (!validation.ok) {
      errors.push(`${pack.id}: ${validation.errors.join(' ')}`);
      continue;
    }
    desired.set(pack.id, pack);
  }

  let removed = 0;
  for (const pack of listAppearancePacks()) {
    if (!desired.has(pack.id) && unregisterAppearancePack(pack.id)) {
      removed += 1;
    }
  }

  let registered = 0;
  for (const pack of desired.values()) {
    const validation = registerAppearancePack(pack);
    if (validation.ok) {
      registered += 1;
    } else {
      errors.push(`${pack.id}: ${validation.errors.join(' ')}`);
    }
  }

  return { registered, removed, errors };
}
