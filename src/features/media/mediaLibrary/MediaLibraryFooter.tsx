import React from 'react';
import type { MediaLibraryState } from './useMediaLibrary';

interface MediaLibraryFooterProps {
  library: MediaLibraryState;
}

export const MediaLibraryFooter: React.FC<MediaLibraryFooterProps> = ({ library }) => {
  const {
    mode,
    multiple,
    assets,
    total,
    replaceAll,
    setReplaceAll,
    selectedAssets,
    setSelectedAssets,
    commitSelection,
  } = library;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] px-5 py-2 text-2xs text-[var(--color-text-faint)]">
      <span>
        已显示 {assets.length} / {total} 个资源
        {multiple ? ` · 已选 ${selectedAssets.length} 张` : ''}
      </span>
      {multiple ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedAssets([])}
            disabled={selectedAssets.length === 0}
            className="rounded-md px-2 py-1 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-40"
          >
            清空
          </button>
          <button
            type="button"
            onClick={commitSelection}
            disabled={selectedAssets.length === 0}
            className="rounded-md bg-[var(--color-accent)] px-3 py-1 text-2xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:opacity-40"
          >
            插入 {selectedAssets.length} 张
          </button>
        </div>
      ) : mode === 'replace' ? (
        <label
          className="flex cursor-pointer items-center gap-1.5 text-[var(--color-text-muted)]"
          title="只改写当前笔记正文，历史版本保持原样"
        >
          <input
            type="checkbox"
            checked={replaceAll}
            onChange={(event) => setReplaceAll(event.target.checked)}
            className="h-3 w-3 accent-[var(--color-accent)]"
          />
          同时替换所有笔记中的引用
        </label>
      ) : (
        <span>资源引用自当前工作区 assets/，不会复制文件。</span>
      )}
    </div>
  );
};
