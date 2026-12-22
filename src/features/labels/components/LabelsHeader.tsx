import React from 'react';
import { Hash } from 'lucide-react';
import type { LabelDTO } from '../../../lib/gitkeep';
import type { LabelCrudState } from '../useLabelCrud';

interface LabelsHeaderProps {
  labels: LabelDTO[];
  crud: LabelCrudState;
}

export const LabelsHeader: React.FC<LabelsHeaderProps> = ({ labels, crud }) => {
  const { unusedLabels, busyAction, handleCleanupUnused } = crud;
  const usedCount = Math.max(0, labels.length - unusedLabels.length);

  return (
    <header className="shrink-0 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-bg)_82%,transparent)] px-6 py-3.5 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <div className="flex items-center gap-2">
            <Hash className="h-4 w-4 text-[var(--color-info)]" />
            <h1 className="folio-page-title font-serif-editorial text-lg font-semibold tracking-tight text-[var(--color-text)]">
              标签管理
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-text-faint)] tabular-nums">
            <span>{labels.length} 个标签</span>
            <span aria-hidden="true" className="text-[var(--color-border-strong)]">
              ·
            </span>
            <span>{usedCount} 个已使用</span>
            {unusedLabels.length > 0 ? (
              <>
                <span aria-hidden="true" className="text-[var(--color-border-strong)]">
                  ·
                </span>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleCleanupUnused}
                  className="font-medium text-[var(--color-highlight-strong)] hover:underline disabled:opacity-50"
                >
                  清理 {unusedLabels.length} 个空标签
                </button>
              </>
            ) : null}
          </div>
        </div>
        <p className="text-xs leading-relaxed text-[var(--color-text-faint)]">
          创建、重命名、合并与清理标签；按标签筛选内容请前往小记或笔记页。
        </p>
      </div>
    </header>
  );
};
