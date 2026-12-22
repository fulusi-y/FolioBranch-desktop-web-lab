import React from 'react';
import { Package } from 'lucide-react';
import { DimensionPackGroup } from './DimensionPackGroup';
import { InstalledPackCard } from './InstalledPackCard';
import { PackAuditLog } from './PackAuditLog';
import { PackDeclarationNotice } from './PackDeclarationNotice';
import { PackManagerToolbar } from './PackManagerToolbar';
import type { PackManagerState } from './usePackManager';

interface InstalledPacksPanelProps {
  manager: PackManagerState;
}

export const InstalledPacksPanel: React.FC<InstalledPacksPanelProps> = ({ manager }) => {
  return (
    <>
      <PackManagerToolbar manager={manager} />

      <div className="space-y-3">
        {manager.showDimensionGroup ? <DimensionPackGroup manager={manager} /> : null}

        {manager.visible.map((record) => (
          <InstalledPackCard key={record.manifest.id} record={record} manager={manager} />
        ))}

        {manager.visible.length === 0 && !manager.showDimensionGroup ? (
          <div className="ui-settings-block ui-settings-block-muted flex items-center gap-2 text-2xs text-[var(--color-text-muted)]">
            <Package className="h-4 w-4 text-[var(--color-text-faint)]" />
            此分类暂无扩展。
          </div>
        ) : null}
      </div>

      <PackAuditLog manager={manager} />
      <PackDeclarationNotice />
    </>
  );
};
