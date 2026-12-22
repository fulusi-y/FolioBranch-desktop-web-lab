import type { AIExtension } from '../../contracts/ai';
import type { AppearanceExtension } from '../../contracts/appearance';
import type { ExtensionValidation } from '../../contracts/common';
import type { ContentExtension } from '../../contracts/content';
import type { ExtensionManifest } from '../../contracts/manifest';
import type { ViewExtension } from '../../contracts/view';
import { validateAi } from './validateAi';
import { validateAppearance } from './validateAppearance';
import { validateBase } from './validateBase';
import { validateContent } from './validateContent';
import { validateView } from './validateView';

export function validateExtension(value: unknown): ExtensionValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!validateBase(value, errors)) {
    return { ok: false, errors, warnings };
  }

  const manifest = value as ExtensionManifest;
  switch (manifest.type) {
    case 'appearance':
      validateAppearance(manifest as AppearanceExtension, errors, warnings);
      break;
    case 'content':
      validateContent(manifest as ContentExtension, errors, warnings);
      break;
    case 'view':
      validateView(manifest as ViewExtension, errors, warnings);
      break;
    case 'ai':
      validateAi(manifest as AIExtension, errors, warnings);
      break;
    default:
      errors.push('Unsupported extension type.');
  }

  return { ok: errors.length === 0, errors, warnings };
}
