import React from 'react';
import type { ViewExtension } from '../../contracts/view';
import { CatalogChip } from './CatalogDetailPrimitives';

interface CatalogViewPreviewProps {
  manifest: ViewExtension;
}

export const CatalogViewPreview: React.FC<CatalogViewPreviewProps> = ({ manifest }) => {
  const view = manifest.views?.[0];
  if (!view) return null;
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-2xs font-semibold text-[var(--color-text)]">
            {view.label}
          </span>
          <CatalogChip>{view.layout}</CatalogChip>
        </div>
        <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="grid grid-cols-3 border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-1 text-2xs text-[var(--color-text-faint)]">
            <span>标题</span>
            <span>文件夹</span>
            <span>更新</span>
          </div>
          {['项目复盘', '本周记录', '研究笔记'].map((title) => (
            <div
              key={title}
              className="grid grid-cols-3 border-b border-[var(--color-border-subtle)] px-2 py-1.5 text-2xs text-[var(--color-text-muted)] last:border-b-0"
            >
              <span className="truncate text-[var(--color-text)]">{title}</span>
              <span>工作区</span>
              <span>刚刚</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <CatalogChip>source: {view.source}</CatalogChip>
        <CatalogChip>layout: {view.layout}</CatalogChip>
        {view.query?.groupBy ? (
          <CatalogChip>groupBy: {view.query.groupBy}</CatalogChip>
        ) : null}
        {view.query?.limit ? <CatalogChip>limit: {view.query.limit}</CatalogChip> : null}
        {(view.actions ?? []).map((action) => (
          <CatalogChip key={action}>动作: {action}</CatalogChip>
        ))}
      </div>
    </div>
  );
};
