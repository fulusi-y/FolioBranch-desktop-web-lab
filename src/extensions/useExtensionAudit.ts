import { useMemo, useSyncExternalStore } from 'react';
import {
  getExtensionAuditVersion,
  listExtensionAudit,
  subscribeExtensionAudit,
  type ExtensionAuditEvent,
} from './host/audit';

export function useExtensionAudit(limit = 8): ExtensionAuditEvent[] {
  const version = useSyncExternalStore(
    subscribeExtensionAudit,
    getExtensionAuditVersion,
    getExtensionAuditVersion,
  );
  return useMemo(() => listExtensionAudit(limit), [limit, version]);
}
