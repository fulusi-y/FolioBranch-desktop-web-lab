import React from 'react';
import type { AIExtension } from '../../contracts/ai';
import { CatalogChip } from './CatalogDetailPrimitives';

interface CatalogAiPreviewProps {
  manifest: AIExtension;
}

export const CatalogAiPreview: React.FC<CatalogAiPreviewProps> = ({ manifest }) => (
  <div className="space-y-3">
    <div className="space-y-1.5">
      {(manifest.actions ?? []).map((action) => (
        <div
          key={action.id}
          className="flex items-start justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-2"
        >
          <div className="min-w-0">
            <div className="text-2xs font-medium text-[var(--color-text)]">
              {action.label}
            </div>
            <div className="mt-0.5 text-2xs text-[var(--color-text-muted)]">
              {action.description}
            </div>
          </div>
          <CatalogChip>{action.output}</CatalogChip>
        </div>
      ))}
    </div>
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-2.5 font-mono text-2xs leading-relaxed">
      <div className="mb-1 text-2xs text-[var(--color-text-faint)]">
        提案预览
      </div>
      <div className="text-[var(--color-success)]">+ ## AI 待办</div>
      <div className="text-[var(--color-success)]">+ - [ ] 完成扩展详情</div>
      <div className="text-[var(--color-success)]">+ - [ ] 补充权限说明</div>
    </div>
  </div>
);
