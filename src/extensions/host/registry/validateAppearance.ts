import { COMPONENT_CONTRACTS } from '../../../appearance/contracts/components';
import { tokenOwner } from '../../../appearance/contracts/tokens';
import type { AppearanceExtension } from '../../contracts/appearance';
import { isRecord } from './validateBase';

export function validateAppearance(
  value: AppearanceExtension,
  errors: string[],
  warnings: string[],
): void {
  if (value.values !== undefined && !isRecord(value.values)) {
    errors.push('appearance.values must be an object.');
  }
  if (value.tokens !== undefined && !isRecord(value.tokens)) {
    errors.push('appearance.tokens must be an object.');
  }
  if (value.variants !== undefined && !isRecord(value.variants)) {
    errors.push('appearance.variants must be an object.');
  }

  const capabilities = new Set(value.capabilities);
  for (const [key, entry] of Object.entries(value.values ?? {})) {
    if (!capabilities.has(key)) {
      errors.push(`appearance.values.${key} requires the ${key} capability.`);
    }
    if (typeof entry !== 'string' || !entry.trim()) {
      errors.push(`appearance.values.${key} must be a non-empty string.`);
    }
  }

  for (const [token, tokenValue] of Object.entries(value.tokens ?? {})) {
    const owner = tokenOwner(token);
    if (!owner) {
      errors.push(`Unknown appearance token: ${token}.`);
      continue;
    }
    if (owner !== 'invariant' && !capabilities.has(owner)) {
      errors.push(`Token ${token} belongs to ${owner}, which is not declared.`);
    }
    if (typeof tokenValue !== 'string' || !tokenValue.trim()) {
      errors.push(`Token ${token} must have a value.`);
    }
  }

  for (const [componentId, variant] of Object.entries(value.variants ?? {})) {
    const contract =
      COMPONENT_CONTRACTS[componentId as keyof typeof COMPONENT_CONTRACTS];
    if (!contract) {
      errors.push(`Unknown component variant target: ${componentId}.`);
    } else if (!contract.variants[variant]) {
      errors.push(`Unknown variant "${variant}" for ${componentId}.`);
    }
  }

  if (value.css) {
    warnings.push(
      'appearance.css is accepted for compatibility but is not injected; use tokens or variants.',
    );
  }
  if (!value.values && !value.tokens && !value.variants && !value.css) {
    warnings.push('appearance pack contributes no values, tokens, variants, or CSS.');
  }
}
