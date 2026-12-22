import React from 'react';
import { Check, Download, HardDrive, Trash2 } from 'lucide-react';
import {
  formatBytes,
  type SpeechDownloadProgress,
  type SpeechModelStatus,
  type SpeechPhase,
} from '../../../lib/speech';
import { cn } from '../../../lib/utils';

interface SpeechModelCardProps {
  model: SpeechModelStatus;
  downloading: SpeechDownloadProgress | null;
  busy: boolean;
  phase: SpeechPhase;
  canSwitch: boolean;
  onSelect: (item: SpeechModelStatus) => void;
  onDownload: (item: SpeechModelStatus) => void;
  onDelete: (item: SpeechModelStatus) => void;
  onCancelDownload: () => void;
}

export const SpeechModelCard: React.FC<SpeechModelCardProps> = ({
  model,
  downloading,
  busy,
  phase,
  canSwitch,
  onSelect,
  onDownload,
  onDelete,
  onCancelDownload,
}) => {
  const isDownloading = downloading?.modelId === model.id;
  const percent =
    isDownloading && downloading && downloading.total && downloading.total > 0
      ? Math.min(100, Math.round((downloading.downloaded / downloading.total) * 100))
      : null;

  return (
    <div
            className={cn(
        'rounded-xl border bg-[var(--color-surface)] p-3',
        model.selected
          ? 'border-[var(--color-accent)]'
          : 'border-[var(--color-border)]',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[var(--color-text)]">
                {model.label}
              </span>
              {model.selected ? (
                <span className="rounded-full bg-[var(--color-accent-faint)] px-2 py-0.5 text-2xs font-medium text-[var(--color-accent-strong)]">
                  当前使用
                </span>
              ) : null}
              <span
                className={
                  model.downloaded
                    ? 'rounded-full bg-[var(--color-accent-faint)] px-2 py-0.5 text-2xs font-medium text-[var(--color-accent-strong)]'
                    : 'rounded-full bg-[var(--color-surface-subtle)] px-2 py-0.5 text-2xs font-medium text-[var(--color-text-muted)]'
                }
              >
                {model.downloaded ? '已下载' : '未下载'}
              </span>
              {model.recommended ? (
                <span className="rounded-full bg-[var(--color-highlight-soft)] px-2 py-0.5 text-2xs font-medium text-[var(--color-highlight-strong)]">
                  推荐
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
              {model.description}
            </p>
            <p className="mt-1 text-2xs text-[var(--color-text-faint)]">
              {formatBytes(model.sizeBytes)} · {model.license} ·{' '}
              {model.languages.length} 种语言
              {model.capabilities.includes('vocabulary') ? ' · 支持热词' : ''}
            </p>
            {model.licenseUrl ? (
              <a
                href={model.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-2xs text-[var(--color-accent-text)] hover:underline"
              >
                查看模型许可
              </a>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {model.selected ? (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-accent)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-accent-strong)]">
              <Check className="h-3.5 w-3.5" />
              使用中
            </span>
          ) : (
            <button
              type="button"
              disabled={!canSwitch}
              onClick={() => onSelect(model)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              切换
            </button>
          )}

          {isDownloading ? (
            <button
              type="button"
              onClick={onCancelDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
            >
              取消下载
            </button>
          ) : model.downloaded ? (
            <button
              type="button"
              disabled={busy || phase !== 'idle'}
              title={
                phase !== 'idle'
                  ? '录音或转写进行中，暂时不能删除模型'
                  : undefined
              }
              onClick={() => onDelete(model)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 className="h-3.5 w-3.5" />
              删除
            </button>
          ) : (
            <button
              type="button"
              disabled={busy || !model.engineAvailable}
              onClick={() => onDownload(model)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-accent)] bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              {`下载（${formatBytes(model.sizeBytes)}）`}
            </button>
          )}
        </div>
      </div>

      {isDownloading ? (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between text-2xs text-[var(--color-text-muted)]">
            <span>正在下载 {model.label}</span>
            <span className="tabular-nums">
              {percent !== null
                ? `${percent}%`
                : formatBytes(downloading?.downloaded ?? 0)}
              {downloading?.total ? ` / ${formatBytes(downloading.total)}` : ''}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-200"
              style={{ width: `${percent ?? 0}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};
