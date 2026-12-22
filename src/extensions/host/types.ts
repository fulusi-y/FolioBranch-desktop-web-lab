import type { ExtensionManifest } from '../contracts/manifest';
import type { ExtensionPermission } from '../contracts/permissions';

export type ExtensionSource = 'builtin' | 'local' | 'marketplace';

export interface ExtensionSnapshot {
  manifest: ExtensionManifest;
  enabled: boolean;
  grantedPermissions: ExtensionPermission[];
  updatedAt: number;
}

export interface ExtensionRecord {
  manifest: ExtensionManifest;
  source: ExtensionSource;
  enabled: boolean;
  installedAt: number;
  updatedAt: number;
  grantedPermissions: ExtensionPermission[];
  /** Built-in core modules cannot be disabled; optional built-ins can. */
  required?: boolean;
  /** Previous version snapshot for one-click rollback / roll-forward. */
  rollback?: ExtensionSnapshot;
}
