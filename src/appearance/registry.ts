import { COMPONENT_CONTRACTS } from './contracts/components';
import type {
  AppearancePack,
  AppearancePackValidation,
  PresetValues,
} from './contracts/packs';
import { tokenOwner } from './contracts/tokens';
import { getCspNonce } from '../lib/cspNonce';

const packs = new Map<string, AppearancePack>();
const listeners = new Set<() => void>();
let packsVersion = 0;

const DIMENSION_KEYS: (keyof PresetValues)[] = [
  'color',
  'type',
  'density',
  'chrome',
  'layout',
  'elevation',
  'shape',
];

function emitPacksChanged(): void {
  packsVersion += 1;
  for (const listener of listeners) listener();
}

function packStyleCss(pack: AppearancePack): string {
  const tokenEntries = Object.entries(pack.tokens ?? {});
  if (!tokenEntries.length) return '';

  const selectors = Object.entries(pack.values ?? {})
    .map(([dimension, value]) => `[data-${dimension}="${value}"]`)
    .join(', ');
  if (!selectors) return '';

  const declarations = tokenEntries
    .map(([token, value]) => `${token}: ${value};`)
    .join(' ');
  return `${selectors} { ${declarations} }`;
}

function syncPackStyle(pack: AppearancePack): void {
  if (typeof document === 'undefined') return;

  const elementId = `appearance-pack-${pack.id}`;
  const css = packStyleCss(pack);
  let style = document.getElementById(elementId) as HTMLStyleElement | null;

  if (!css) {
    style?.remove();
    return;
  }

  if (!style) {
    style = document.createElement('style');
    style.id = elementId;
    style.dataset.appearancePack = pack.id;
    const nonce = getCspNonce();
    if (nonce) style.nonce = nonce;
    document.head.appendChild(style);
  }
  style.textContent = css;
}

export function validateAppearancePack(
  pack: AppearancePack,
): AppearancePackValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!pack.id || !/^[a-z0-9][a-z0-9._-]*$/i.test(pack.id)) {
    errors.push('Pack id must be a stable slug (letters, digits, dot, dash, underscore).');
  }
  if (pack.apiVersion !== 1) {
    errors.push('Unsupported apiVersion; expected 1.');
  }

  const capabilities = Array.isArray(pack.capabilities)
    ? pack.capabilities
    : [];
  if (!capabilities.length) {
    errors.push('Pack must declare at least one capability.');
  }
  if (new Set(capabilities).size !== capabilities.length) {
    errors.push('Pack capabilities must be unique.');
  }
  for (const capability of capabilities) {
    if (capability === 'mode') {
      errors.push('Mode is user-owned and cannot be a pack capability.');
    } else if (!DIMENSION_KEYS.includes(capability as keyof PresetValues)) {
      errors.push(`Unknown appearance capability: ${capability}.`);
    }
  }
  const capabilitySet = new Set(capabilities);

  const values =
    pack.values && typeof pack.values === 'object' ? pack.values : {};
  const tokens =
    pack.tokens && typeof pack.tokens === 'object' ? pack.tokens : {};
  const variants =
    pack.variants && typeof pack.variants === 'object' ? pack.variants : {};

  for (const [rawKey, value] of Object.entries(values)) {
    const key = rawKey as keyof PresetValues;
    if (!DIMENSION_KEYS.includes(key)) {
      errors.push(`Unknown appearance dimension: ${rawKey}.`);
      continue;
    }
    if (!capabilitySet.has(key as (typeof capabilities)[number])) {
      errors.push(`Pack contributes ${rawKey} without declaring its capability.`);
    }
    if (typeof value !== 'string' || !value.trim()) {
      errors.push(`Empty value for ${rawKey}.`);
    }
  }

  if (Object.keys(tokens).length > 0 && Object.keys(values).length === 0) {
    errors.push('Token-only packs must declare at least one dimension value.');
  }

  for (const [token, value] of Object.entries(tokens)) {
    const owner = tokenOwner(token);
    if (!owner) {
      errors.push(`Unknown token: ${token}.`);
      continue;
    }
    if (owner !== 'invariant' && !capabilitySet.has(owner)) {
      errors.push(`Token ${token} belongs to ${owner}, which is not declared.`);
    }
    if (/@import|javascript\s*:|expression\s*\(/i.test(value)) {
      errors.push(`Unsafe token value for ${token}.`);
    }
    if (/url\(\s*['"]?https?:/i.test(value)) {
      errors.push(`External URL is not allowed in ${token}.`);
    }
  }

  for (const [componentId, variant] of Object.entries(variants)) {
    const contract =
      COMPONENT_CONTRACTS[componentId as keyof typeof COMPONENT_CONTRACTS];
    if (!contract) {
      errors.push(`Unknown component: ${componentId}.`);
    } else if (!contract.variants[variant]) {
      errors.push(`Unknown variant "${variant}" for ${componentId}.`);
    }
  }

  if (pack.css) {
    // Raw CSS is accepted so older packs still import, but it is never
    // injected. Tokens and variants are the only executable surface a pack
    // gets; this keeps a scoped-looking selector from smuggling a global rule.
    warnings.push(
      'Raw CSS is not injected. Use tokens or component variants instead.',
    );
  }

  if (!pack.preview?.label) {
    errors.push('Pack must provide a preview label.');
  }

  return { ok: errors.length === 0, errors, warnings };
}

export function registerAppearancePack(
  pack: AppearancePack,
): AppearancePackValidation {
  const validation = validateAppearancePack(pack);
  if (!validation.ok) return validation;

  const existing = packs.get(pack.id);
  if (existing) {
    document.getElementById(`appearance-pack-${existing.id}`)?.remove();
  }
  packs.set(pack.id, pack);
  syncPackStyle(pack);
  emitPacksChanged();
  return validation;
}

export function unregisterAppearancePack(id: string): boolean {
  const pack = packs.get(id);
  if (!pack) return false;

  packs.delete(id);
  if (typeof document !== 'undefined') {
    document.getElementById(`appearance-pack-${id}`)?.remove();
  }
  emitPacksChanged();
  return true;
}

export function listAppearancePacks(): AppearancePack[] {
  return [...packs.values()];
}

export function getAppearancePack(id: string): AppearancePack | undefined {
  return packs.get(id);
}

export function listDimensionPacks(
  dimension: keyof PresetValues,
): AppearancePack[] {
  return listAppearancePacks().filter((pack) => Boolean(pack.values?.[dimension]));
}

export function subscribeAppearancePacks(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAppearancePacksVersion(): number {
  return packsVersion;
}


