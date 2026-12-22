import type { ExtensionValidation } from '../../contracts/common';
import type { ExtensionPermission } from '../../contracts/permissions';
import type { ExtensionRecord, ExtensionSource } from '../types';

export interface InstallExtensionOptions {
  source?: ExtensionSource;
  enabled?: boolean;
  /** Built-in core modules reject disable. Ignored for local packs. */
  required?: boolean;
  /**
   * Permissions the user explicitly granted. Defaults to none, so a caller
   * cannot silently grant capabilities the install UI never showed.
   */
  grantedPermissions?: ExtensionPermission[];
}

export interface InstallExtensionResult extends ExtensionValidation {
  record?: ExtensionRecord;
}

export type ExtensionActivationIssue =
  | { kind: 'compatibility'; message: string }
  | {
      kind: 'permission';
      message: string;
      permissions: ExtensionPermission[];
    };
