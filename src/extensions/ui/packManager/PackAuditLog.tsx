import React from 'react';
import { History } from 'lucide-react';
import { timeAgo } from '../../../lib/gitkeep';
import { AUDIT_LABELS } from './packManagerModel';
import type { PackManagerState } from './usePackManager';

interface PackAuditLogProps {
  manager: PackManagerState;
}

export const PackAuditLog: React.FC<PackAuditLogProps> = ({ manager }) => {
  const { audit } = manager;

  if (audit.length === 0) return null;

  return (
    <div
      data-extension-audit=""
      className="space-y-2 border-t border-[var(--color-border)] pt-6"
    >
      <div className="flex items-center gap-1.5 text-2xs font-medium text-[var(--color-text)]">
        <History className="h-3.5 w-3.5 text-[var(--color-accent)]" />
        最近活动
      </div>
      <div className="space-y-1.5">
        {audit.map((event) => (
          <div
            key={event.id}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-1.5 text-2xs"
          >
            <span className="font-medium text-[var(--color-text)]">
              {event.extensionName}
            </span>
            <span className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-text-muted)]">
              {AUDIT_LABELS[event.action]}
            </span>
            {event.detail ? (
              <span className="truncate font-mono text-2xs text-[var(--color-text-faint)]">
                {event.detail}
              </span>
            ) : null}
            <span className="ml-auto text-2xs text-[var(--color-text-faint)]">
              {timeAgo(event.at)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
