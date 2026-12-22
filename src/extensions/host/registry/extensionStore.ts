import type { ExtensionType, ExtensionValidation } from '../../contracts/common';
import type { ExtensionManifest } from '../../contracts/manifest';
import { validateExtension } from './validateExtension';

const extensions = new Map<string, ExtensionManifest>();
const listeners = new Set<() => void>();
let version = 0;

function emit(): void {
  version += 1;
  for (const listener of listeners) listener();
}

export function registerExtension(
  manifest: ExtensionManifest,
): ExtensionValidation {
  const result = validateExtension(manifest);
  if (!result.ok) return result;
  extensions.set(manifest.id, manifest);
  emit();
  return result;
}

export function listExtensions(type?: ExtensionType): ExtensionManifest[] {
  const all = [...extensions.values()];
  return type ? all.filter((extension) => extension.type === type) : all;
}

export function getExtension(id: string): ExtensionManifest | undefined {
  return extensions.get(id);
}

export function unregisterExtension(id: string): boolean {
  const removed = extensions.delete(id);
  if (removed) emit();
  return removed;
}

export function subscribeExtensions(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getExtensionsVersion(): number {
  return version;
}
