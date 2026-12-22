import { BUILTIN_APPEARANCE_PACKS } from '../appearance/packs/builtin';
import { BUILTIN_CONTENT_EXTENSIONS } from './packs/content/builtin';
import { syncContentRuntime } from './packs/content/runtime';
import { BUILTIN_VIEW_EXTENSIONS } from './packs/view/builtin';
import { syncViewRuntime } from './packs/view/runtime';
import { BUILTIN_AI_EXTENSIONS } from './packs/ai/builtin';
import { syncAIRuntime } from './packs/ai/runtime';
import { isBuiltinEnabled } from './host/builtinState';
import {
  hydrateExtensionRecords,
  installExtension,
  listExtensionRecords,
  subscribeExtensionRecords,
} from './host/lifecycle';
import { readExtensionRecords } from './host/store';
import {
  migrateLegacyAppearancePacks,
  toAppearanceExtension,
} from './packs/appearance/adapter';
import { syncAppearanceRuntime } from './packs/appearance/runtime';

export interface ExtensionBootstrapReport {
  registered: number;
  removed: number;
  errors: string[];
}

let started = false;
let lastReport: ExtensionBootstrapReport = {
  registered: 0,
  removed: 0,
  errors: [],
};

/**
 * Boots the extension host before React renders:
 *
 * 1. registers code-owned built-ins (never persisted),
 * 2. restores locally installed extensions,
 * 3. migrates packs stored by the pre-host appearance registry,
 * 4. projects enabled appearance extensions into the appearance runtime.
 *
 * Safe to call more than once; only the first call bootstraps.
 */
export function bootstrapExtensions(): ExtensionBootstrapReport {
  if (started) return lastReport;
  started = true;

  const errors: string[] = [];

  for (const pack of BUILTIN_APPEARANCE_PACKS) {
    const result = installExtension(toAppearanceExtension(pack), {
      source: 'builtin',
      enabled: true,
      required: true,
      grantedPermissions: [],
    });
    if (!result.ok) {
      errors.push(`${pack.id}: ${result.errors.join(' ')}`);
    }
  }
  for (const extension of BUILTIN_CONTENT_EXTENSIONS) {
    const result = installExtension(extension, {
      source: 'builtin',
      enabled: isBuiltinEnabled(extension.id),
      required: false,
      grantedPermissions: [],
    });
    if (!result.ok) {
      errors.push(`${extension.id}: ${result.errors.join(' ')}`);
    }
  }
  for (const extension of BUILTIN_VIEW_EXTENSIONS) {
    const result = installExtension(extension, {
      source: 'builtin',
      enabled: isBuiltinEnabled(extension.id),
      required: false,
      grantedPermissions: [],
    });
    if (!result.ok) {
      errors.push(`${extension.id}: ${result.errors.join(' ')}`);
    }
  }
  for (const extension of BUILTIN_AI_EXTENSIONS) {
    const result = installExtension(extension, {
      source: 'builtin',
      enabled: isBuiltinEnabled(extension.id),
      required: false,
      grantedPermissions: [],
    });
    if (!result.ok) {
      errors.push(`${extension.id}: ${result.errors.join(' ')}`);
    }
  }

  errors.push(...hydrateExtensionRecords(readExtensionRecords()));
  errors.push(...migrateLegacyAppearancePacks());

  const appearanceRuntime = syncAppearanceRuntime();
  const contentRuntime = syncContentRuntime();
  const viewRuntime = syncViewRuntime();
  const aiRuntime = syncAIRuntime();
  errors.push(
    ...appearanceRuntime.errors,
    ...contentRuntime.errors,
    ...viewRuntime.errors,
    ...aiRuntime.errors,
  );

  subscribeExtensionRecords(() => {
    const appearance = syncAppearanceRuntime();
    const content = syncContentRuntime();
    const views = syncViewRuntime();
    const ai = syncAIRuntime();
    lastReport = {
      ...lastReport,
      errors: [
        ...appearance.errors,
        ...content.errors,
        ...views.errors,
        ...ai.errors,
      ],
    };
  });

  lastReport = {
    registered: listExtensionRecords().length,
    removed: appearanceRuntime.removed,
    errors,
  };
  return lastReport;
}

export function getExtensionBootstrapReport(): ExtensionBootstrapReport {
  return lastReport;
}
