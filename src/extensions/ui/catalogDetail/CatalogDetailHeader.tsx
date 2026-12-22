import React from 'react';
import { Sparkles, X } from 'lucide-react';
import type { ExtensionCatalogEntry } from '../../catalog/types';
import { EXTENSION_TYPE_LABELS } from '../labels';
import { CatalogChip } from './CatalogDetailPrimitives';

interface CatalogDetailHeaderProps {
  entry: ExtensionCatalogEntry;
  displayName: string;
  sameTypeCount: number;
  onClose: () => void;
}

export const CatalogDetailHeader: React.FC<CatalogDetailHeaderProps> = ({
  entry,
  displayName,
  sameTypeCount,
  onClose,
}) => {
  const manifest = entry.manifest;
  return (
    <header className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3
              id="catalog-detail-title"
              className="text-sm font-semibold text-[var(--color-text)]"
            >
              {displayName}
            </h3>
            <CatalogChip>{EXTENSION_TYPE_LABELS[manifest.type]}</CatalogChip>
            <CatalogChip>
              {entry.source === 'official' ? '官方' : '社区'}
            </CatalogChip>
            {entry.featured ? <CatalogChip>精选</CatalogChip> : null}
          </div>
          <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            {manifest.description}
          </p>
          <p className="mt-0.5 font-mono text-2xs text-[var(--color-text-faint)]">
            {manifest.id} · v{manifest.version} · 同类已安装{' '}
            {sameTypeCount}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭扩展详情"
        title="关闭扩展详情"
        className="rounded-md p-1 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
      >
        <X className="h-4 w-4" />
      </button>
    </header>
  );
};
