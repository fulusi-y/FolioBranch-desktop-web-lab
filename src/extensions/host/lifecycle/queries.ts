import type { ExtensionType } from '../../contracts/common';
import type { ExtensionPermission } from '../../contracts/permissions';
import { isExtensionCompatible } from '../version';
import type { ExtensionRecord } from '../types';
import {
  getRecordsVersion,
  isRecordAuthorized,
  records,
  subscribeRecordsChanged,
} from './recordStore';

export function getExtensionRecord(id: string): ExtensionRecord | undefined {
  return records.get(id);
}

export function listExtensionRecords(type?: ExtensionType): ExtensionRecord[] {
  const all = [...records.values()];
  return type
    ? all.filter((record) => record.manifest.type === type)
    : all;
}

export function listEnabledExtensions(type?: ExtensionType): ExtensionRecord[] {
  return listExtensionRecords(type).filter((record) => record.enabled);
}

/**
 * Extensions that may actually contribute runtime behavior: enabled,
 * version-compatible, and fully authorized.
 */
export function listActiveExtensions(type?: ExtensionType): ExtensionRecord[] {
  return listExtensionRecords(type).filter(
    (record) =>
      record.enabled &&
      isExtensionCompatible(record.manifest) &&
      isRecordAuthorized(record),
  );
}

export function hasGrantedPermission(
  id: string,
  permission: ExtensionPermission,
): boolean {
  return Boolean(records.get(id)?.grantedPermissions.includes(permission));
}

export function subscribeExtensionRecords(listener: () => void): () => void {
  return subscribeRecordsChanged(listener);
}

export function getExtensionRecordsVersion(): number {
  return getRecordsVersion();
}
