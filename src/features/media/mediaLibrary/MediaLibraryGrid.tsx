import React from 'react';
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { AssetTile } from './AssetTile';
import type { MediaLibraryState } from './useMediaLibrary';

interface MediaLibraryGridProps {
  library: MediaLibraryState;
}

export const MediaLibraryGrid: React.FC<MediaLibraryGridProps> = ({ library }) => {
  const {
    mode,
    multiple,
    assets,
    total,
    loading,
    loadingMore,
    error,
    debouncedQuery,
    replaceAll,
    deletingPath,
    selectedAssets,
    loadPage,
    onPick,
    toggleSelection,
    copyPath,
    deleteAsset,
    startAssetDrag,
    setDraggingAsset,
  } = library;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-xs text-[var(--color-text-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          正在读取资源…
        </div>
      ) : error ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-2 py-14 text-center">
          <AlertCircle className="h-5 w-5 text-[var(--color-danger)]" />
          <p className="text-xs text-[var(--color-text-muted)]">{error}</p>
          <p className="text-2xs text-[var(--color-text-faint)]">
            仍可点击“上传图片”导入新资源。
          </p>
        </div>
      ) : total === 0 ? (
        <div className="flex flex-col items-center gap-2 py-14 text-center">
          <ImageIcon className="h-6 w-6 text-[var(--color-text-faint)]" />
          <p className="text-xs text-[var(--color-text-muted)]">
            {debouncedQuery
              ? '没有匹配的资源。'
              : '当前工作区还没有媒体资源。'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {assets.map((asset) => (
              <AssetTile
                key={asset.relativePath}
                asset={asset}
                replaceAll={mode === 'replace' && replaceAll}
                multiple={multiple}
                selected={selectedAssets.some(
                  (item) => item.relativePath === asset.relativePath,
                )}
                deleting={deletingPath === asset.relativePath}
                onPick={onPick}
                onToggle={toggleSelection}
                onCopy={(target) => void copyPath(target)}
                onDelete={(target) => void deleteAsset(target)}
                onDragStart={startAssetDrag}
                onDragEnd={() => setDraggingAsset(false)}
              />
            ))}
          </div>
          {assets.length < total ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void loadPage(assets.length, true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-2xs text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)] disabled:opacity-50"
              >
                {loadingMore ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : null}
                加载更多（已显示 {assets.length} / {total}）
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};
