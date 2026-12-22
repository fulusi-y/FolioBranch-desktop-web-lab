import React from 'react';
import { openUsage } from './packManagerModel';
import type { PackManagerState } from './usePackManager';

interface DimensionPackGroupProps {
  manager: PackManagerState;
}

export const DimensionPackGroup: React.FC<DimensionPackGroupProps> = ({ manager }) => {
  const { dimensionPacks } = manager;

  return (
    <div
      data-extension-group="appearance-dimensions"
      className="ui-settings-block space-y-2"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[var(--color-text)]">
              内置外观维度
            </span>
            <span className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-text-faint)]">
              {dimensionPacks.length}
            </span>
          </div>
          <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            外观维度默认值来自站点设计默认值，可在「外观」中按需覆盖；内置取值仅作兼容登记，不需要逐个管理。
          </p>
        </div>
        <button
          type="button"
          onClick={() => openUsage('appearance')}
          className="rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-2xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
        >
          去外观
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {dimensionPacks.map((record) => (
          <span
            key={record.manifest.id}
            title={record.manifest.description}
            className="rounded-full border border-[var(--color-border)] px-2 py-0.5 text-2xs text-[var(--color-text-muted)]"
          >
            {record.manifest.preview.label ?? record.manifest.name}
          </span>
        ))}
      </div>
    </div>
  );
};
