import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileAudio,
  FileVideo,
  Loader2,
  Trash2,
} from 'lucide-react';
import type { AssetListItemDTO, ImportedAssetDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { AssetImage } from '../../../components/ui/AssetImage';
import type { MediaLibraryPickOptions } from '../mediaLibrary';
import {
  assetHistoryHint,
  assetReferenceLabel,
  formatAssetSize,
  isAssetUnreferenced,
} from '../mediaLibraryModel';

interface AssetTileProps {
  asset: AssetListItemDTO;
  replaceAll: boolean;
  multiple: boolean;
  selected: boolean;
  deleting: boolean;
  onPick: (asset: ImportedAssetDTO, options?: MediaLibraryPickOptions) => void;
  onToggle: (asset: AssetListItemDTO) => void;
  onCopy: (asset: AssetListItemDTO) => void;
  onDelete: (asset: AssetListItemDTO) => void;
  onDragStart: (event: React.DragEvent, asset: AssetListItemDTO) => void;
  onDragEnd: () => void;
}

export const AssetTile: React.FC<AssetTileProps> = ({
  asset,
  replaceAll,
  multiple,
  selected,
  deleting,
  onPick,
  onToggle,
  onCopy,
  onDelete,
  onDragStart,
  onDragEnd,
}) => {
  const [confirming, setConfirming] = useState(false);
  const [dimensions, setDimensions] = useState<string | null>(null);
  const isImage = asset.mimeType.startsWith('image/');
  const isAudio = asset.mimeType.startsWith('audio/');
  const Icon = isAudio ? FileAudio : FileVideo;
  const unreferenced = isAssetUnreferenced(asset);
  const referenceLabel = assetReferenceLabel(asset);
  const historyHint = assetHistoryHint(asset);
  return (
    <div
      data-asset-path={asset.relativePath}
      className={cn(
        'group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]',
        selected &&
          'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]',
      )}
      title={asset.relativePath}
    >
      <button
        type="button"
        draggable
        onClick={() =>
          multiple ? onToggle(asset) : onPick(asset, { replaceAll })
        }
        onDragStart={(event) => onDragStart(event, asset)}
        onDragEnd={onDragEnd}
        className="flex min-w-0 cursor-grab flex-col text-left active:cursor-grabbing"
        title={
          multiple
            ? `${selected ? '取消选择' : '选择'} ${asset.originalName || asset.fileName}`
            : `选择 ${asset.originalName || asset.fileName}`
        }
        aria-pressed={multiple ? selected : undefined}
      >
        <span className="flex h-24 w-full items-center justify-center overflow-hidden bg-[var(--color-surface-subtle)]">
          {isImage ? (
            <AssetImage
              src={asset.relativePath}
              alt={asset.originalName || asset.fileName}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
              loading="lazy"
              onLoad={(event) => {
                const image = event.currentTarget;
                if (image.naturalWidth && image.naturalHeight) {
                  setDimensions(`${image.naturalWidth}×${image.naturalHeight}`);
                }
              }}
            />
          ) : (
            <Icon className="h-6 w-6 text-[var(--color-text-faint)]" />
          )}
        </span>
        <span className="min-w-0 px-2 py-1.5">
          <span className="block truncate text-2xs font-medium text-[var(--color-text)]">
            {asset.originalName || asset.fileName}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-2xs text-[var(--color-text-faint)]">
            <span>{formatAssetSize(asset.size)}</span>
            {dimensions ? <span title="原始像素尺寸">{dimensions}</span> : null}
            <span
              title={historyHint}
              className={cn(
                asset.referenced && 'text-[var(--color-accent-strong)]',
              )}
            >
              {referenceLabel}
            </span>
          </span>
        </span>
      </button>

      <div className="pointer-events-none absolute inset-x-1.5 top-1.5 flex items-start justify-between gap-1">
        {multiple ? (
          <span
            aria-hidden
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded-full border shadow-xs',
              selected
                ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-on-accent)]'
                : 'border-[var(--color-border-strong)] bg-[var(--color-surface)]/85 text-transparent',
            )}
          >
            <Check className="h-2.5 w-2.5" />
          </span>
        ) : (
          <span />
        )}
        <div className="pointer-events-none flex flex-col gap-1 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onCopy(asset)}
            className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-1 text-[var(--color-text-faint)] shadow-xs hover:text-[var(--color-accent-strong)]"
            title="复制相对路径"
            aria-label={`复制相对路径 ${asset.originalName || asset.fileName}`}
          >
            <Copy className="h-3 w-3" />
          </button>
          {unreferenced ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={deleting}
              className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-1 text-[var(--color-text-faint)] shadow-xs hover:text-[var(--color-danger)]"
              title="删除未引用资源"
              aria-label={`删除未引用资源 ${asset.originalName || asset.fileName}`}
            >
              {deleting ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Trash2 className="h-3 w-3" />
              )}
            </button>
          ) : null}
        </div>
      </div>

      {confirming ? (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--color-surface)]/95 p-3 text-center">
          <p className="text-2xs font-medium text-[var(--color-text)]">
            删除这个资源？
          </p>
          <p className="line-clamp-2 text-2xs text-[var(--color-text-faint)]">
            {asset.originalName || asset.fileName}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md border border-[var(--color-border)] px-2 py-1 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                onDelete(asset);
              }}
              className="rounded-md bg-[var(--color-danger)] px-2 py-1 text-2xs font-medium text-[var(--color-on-danger)] hover:opacity-90"
            >
              删除
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
