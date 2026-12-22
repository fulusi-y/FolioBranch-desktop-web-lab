import {
  isExtensionType,
  type ExtensionType,
} from '../../contracts/common';
import type { ExtensionManifest } from '../../contracts/manifest';
import { isExtensionPermission } from '../../contracts/permissions';
import { CAPABILITIES, ID_SLUG, SEMVER } from './registryConstants';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function uniqueStrings(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((entry) => typeof entry === 'string' && entry.trim().length > 0) &&
    new Set(value).size === value.length
  );
}

export function validateBase(
  value: unknown,
  errors: string[],
): value is ExtensionManifest {
  if (!isRecord(value)) {
    errors.push('Extension manifest must be an object.');
    return false;
  }

  if (typeof value.id !== 'string' || !ID_SLUG.test(value.id)) {
    errors.push('Extension id must be a stable slug (letters, digits, dot, dash, underscore).');
  }
  if (!isExtensionType(value.type)) {
    errors.push('Extension type must be appearance, content, view, or ai.');
    return false;
  }
  if (typeof value.name !== 'string' || !value.name.trim()) {
    errors.push('Extension name is required.');
  }
  if (typeof value.version !== 'string' || !SEMVER.test(value.version)) {
    errors.push('Extension version must be semver.');
  }
  if (value.apiVersion !== 1) {
    errors.push('Unsupported apiVersion; expected 1.');
  }
  if (typeof value.description !== 'string' || !value.description.trim()) {
    errors.push('Extension description is required.');
  }
  if (!uniqueStrings(value.capabilities)) {
    errors.push('capabilities must be a non-empty list of unique strings.');
  } else {
    const known = CAPABILITIES[value.type as ExtensionType];
    for (const capability of value.capabilities) {
      if (!known.includes(capability)) {
        errors.push(`Unknown capability for ${value.type}: ${capability}.`);
      }
    }
  }
  if (
    !Array.isArray(value.permissions) ||
    value.permissions.some((permission) => !isExtensionPermission(permission))
  ) {
    errors.push('permissions must contain only known permission ids.');
  }
  if (value.compatibility !== undefined) {
    if (
      !isRecord(value.compatibility) ||
      typeof value.compatibility.app !== 'string' ||
      typeof value.compatibility.minVersion !== 'string' ||
      !SEMVER.test(value.compatibility.minVersion)
    ) {
      errors.push('compatibility must declare app and semver minVersion.');
    } else if (value.compatibility.app !== 'foliobranch') {
      errors.push('compatibility.app must be foliobranch.');
    }
    if (
      isRecord(value.compatibility) &&
      value.compatibility.maxVersion !== undefined &&
      (typeof value.compatibility.maxVersion !== 'string' ||
        !SEMVER.test(value.compatibility.maxVersion))
    ) {
      errors.push('compatibility.maxVersion must be semver when present.');
    }
  }
  if (
    !isRecord(value.preview) ||
    typeof value.preview.description !== 'string' ||
    !value.preview.description.trim()
  ) {
    errors.push('preview.description is required.');
  }
  return errors.length === 0;
}
