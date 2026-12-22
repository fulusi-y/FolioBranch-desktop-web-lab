import React from 'react';
import {
  Image as ImageIcon,
  Loader2,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { MediaLibraryState } from './useMediaLibrary';

interface MediaLibraryHeaderProps {
  library: MediaLibraryState;
}

export const MediaLibraryHeader: React.FC<MediaLibraryHeaderProps> = ({ library }) => {
  const {
    mode,
    multiple,
    query,
    setQuery,
    kind,
    setKind,
    filters,
    uploading,
    uploadNew,
    onClose,
  } = library;

  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--color-border)] px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text)]">
            <ImageIcon className="h-4 w-4 text-[var(--color-accent)]" />
            媒体库
          </div>
          <p className="mt-0.5 text-2xs text-[var(--color-text-faint)]">
            {mode === 'replace'
              ? '选择一张已有图片替换当前引用，或上传新图片。'
              : multiple
                ? '选择已有图片（可多选），或上传新图片后一次插入。'
                : '选择已有资源插入，或上传新图片。'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          aria-label="关闭媒体库"
          title="关闭媒体库"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--color-border)] px-5 py-2.5">
        <div className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-faint)]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索文件名…"
            aria-label="搜索媒体资源"
            className="h-8 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] pl-8 pr-2 text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        <div
          className="flex items-center rounded-lg border border-[color-mix(in_srgb,var(--color-accent)_18%,var(--color-border-subtle))] bg-[var(--color-accent-faint)] p-0.5"
          role="group"
          aria-label="资源类型"
        >
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={kind === item.id}
              onClick={() => setKind(item.id)}
              className={cn(
                'h-7 rounded-md px-2.5 text-2xs font-medium transition-colors',
                kind === item.id
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={uploading}
          onClick={() => void uploadNew()}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--color-highlight)] px-3 text-2xs font-medium text-[var(--color-on-highlight)] transition-colors hover:bg-[var(--color-highlight-strong)] disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          上传图片
        </button>
      </div>
    </>
  );
};
