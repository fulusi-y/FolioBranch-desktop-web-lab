import type { ExtensionType } from './common';
import type { ExtensionPermission } from './permissions';

export interface ExtensionCompatibility {
  app: string;
  minVersion: string;
  maxVersion?: string;
}

export interface ExtensionPreview {
  /** User-facing display label; defaults to the manifest name. */
  label?: string;
  icon?: string;
  screenshots?: string[];
  description: string;
}

export interface ExtensionManifest {
  id: string;
  type: ExtensionType;
  name: string;
  version: string;
  apiVersion: 1;
  description: string;
  author?: string;
  license?: string;
  capabilities: string[];
  permissions: ExtensionPermission[];
  compatibility?: ExtensionCompatibility;
  preview: ExtensionPreview;
}
