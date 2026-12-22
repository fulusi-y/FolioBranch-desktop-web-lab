import { useMemo, useSyncExternalStore } from 'react';
import type { ExtensionType } from './contracts/common';
import {
  getExtensionRecordsVersion,
  listExtensionRecords,
  subscribeExtensionRecords,
} from './host/lifecycle';
import type { ExtensionRecord } from './host/types';

export function useExtensionRecords(type?: ExtensionType): ExtensionRecord[] {
  const version = useSyncExternalStore(
    subscribeExtensionRecords,
    getExtensionRecordsVersion,
    getExtensionRecordsVersion,
  );
  return useMemo(() => listExtensionRecords(type), [type, version]);
}
