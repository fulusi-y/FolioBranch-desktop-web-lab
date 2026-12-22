import React from 'react';
import { Check, Download } from 'lucide-react';
import type { ExtensionType } from '../../contracts/common';
import type { ExtensionCatalogEntry } from '../../catalog/types';

interface CatalogDetailFooterProps {
  entry: ExtensionCatalogEntry;
  installed: boolean;
  onClose: () => void;
  onInstall: (entry: ExtensionCatalogEntry) => void;
  onOpenUsage: (type: ExtensionType) => void;
}

export const CatalogDetailFooter: React.FC<CatalogDetailFooterProps> = ({
  entry,
  installed,
  onClose,
  onInstall,
  onOpenUsage,
}) => {
  const manifest = entry.manifest;
  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-4 py-3">
      <span className="text-2xs text-[var(--color-text-faint)]">
        来源：{entry.source === 'official' ? '官方目录' : '社区目录'}
        {manifest.compatibility
          ? ` · 需要应用 ${manifest.compatibility.minVersion}+`
          : ''}
      </span>
      <div className="flex items-center gap-2">
        {installed ? (
          <button
            type="button"
            onClick={() => onOpenUsage(manifest.type)}
            className="rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-2xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
          >
            去使用
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
        >
          关闭
        </button>
        <button
          type="button"
          disabled={installed}
          onClick={() => onInstall(entry)}
          className={
            installed
              ? 'inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-2xs font-medium text-[var(--color-text-faint)]'
              : 'inline-flex items-center gap-1 rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-2xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]'
          }
        >
          {installed ? (
            <Check className="h-3 w-3" />
          ) : (
            <Download className="h-3 w-3" />
          )}
          {installed ? '已安装' : '安装扩展'}
        </button>
      </div>
    </footer>
  );
};
