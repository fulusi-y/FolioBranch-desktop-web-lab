import { unregisterExtension } from '../registry';
import {
  auditRecord,
  emitRecordsChanged,
  persistRecords,
  records,
} from './recordStore';

export function uninstallExtension(id: string): boolean {
  const record = records.get(id);
  if (!record || record.source === 'builtin') return false;

  records.delete(id);
  unregisterExtension(id);
  persistRecords();
  auditRecord('uninstall', record, `v${record.manifest.version}`);
  emitRecordsChanged();
  return true;
}
