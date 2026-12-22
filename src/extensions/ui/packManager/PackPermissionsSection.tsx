import React from 'react';
import { Check, Lock, ShieldCheck } from 'lucide-react';
import type { ExtensionRecord } from '../../host/types';
import { permissionLabel } from './packManagerModel';
import type { PackManagerState } from './usePackManager';

interface PackPermissionsSectionProps {
  manager: PackManagerState;
  record: ExtensionRecord;
  displayName: string;
  builtin: boolean;
}

export const PackPermissionsSection: React.FC<PackPermissionsSectionProps> = ({
  manager,
  record,
  displayName,
  builtin,
}) => {
  const { manifest } = record;
  const { pendingRevoke, setPendingRevoke, handleRevoke } = manager;

  if (manifest.permissions.length === 0) return null;

  return (
    <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1 text-2xs font-medium text-[var(--color-text-faint)]">
          <ShieldCheck className="h-3 w-3" />
          权限
        </span>
        {manifest.permissions.map((permission) => {
          const granted = record.grantedPermissions.includes(permission);
          return (
            <span
              key={permission}
              data-granted={granted}
              title={permissionLabel(permission)}
              className={
                granted
                  ? 'inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] px-1.5 py-0.5 font-mono text-2xs text-[var(--color-text-muted)]'
                  : 'inline-flex items-center gap-1 rounded-md border border-[color-mix(in_srgb,var(--color-highlight)_30%,transparent)] px-1.5 py-0.5 font-mono text-2xs text-[var(--color-highlight-strong)]'
              }
            >
              {granted ? (
                <Check className="h-2.5 w-2.5 text-[var(--color-accent)]" />
              ) : (
                <Lock className="h-2.5 w-2.5" />
              )}
              {permission}
            </span>
          );
        })}
      </div>

      {!builtin && record.grantedPermissions.length > 0 ? (
        <div className="flex items-center justify-end gap-2">
          {pendingRevoke === manifest.id ? (
            <>
              <button
                type="button"
                onClick={() => handleRevoke(manifest.id, displayName)}
                className="rounded-lg border border-[color-mix(in_srgb,var(--color-danger)_35%,transparent)] px-2.5 py-1 text-2xs font-medium text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger)_8%,transparent)]"
              >
                确认撤销
              </button>
              <button
                type="button"
                onClick={() => setPendingRevoke(null)}
                className="rounded-lg px-2 py-1 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
              >
                取消
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setPendingRevoke(manifest.id)}
              className="text-2xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:underline"
            >
              撤销权限
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
};
