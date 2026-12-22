import React from 'react';
import { Download, Loader2, Mic, Square } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { formatBytes } from '../../lib/speech';
import { useSpeechController } from './SpeechProvider';

interface DictationButtonProps {
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Speech action rendered through the editor action slot or the sheet action.
 *
 * This component owns no editor reference and no global keydown listener:
 * placement comes from the host surface, insertion comes from the active
 * editor target, and the shortcut/command belongs to SpeechProvider.
 */
export const DictationButton: React.FC<DictationButtonProps> = ({
  disabled = false,
  compact = false,
  className,
}) => {
  const {
    phase,
    model,
    preflight,
    downloading,
    busy,
    available,
    download,
    toggle,
    stop,
  } = useSpeechController();

  if (!available) return null;

  const engineUnavailable = model ? !model.engineAvailable : false;
  const modelMissing = model ? !model.downloaded : false;
  const blockedCheck =
    preflight && !preflight.ok
      ? preflight.checks.find((check) => check.level === 'block')
      : undefined;
  const preflightBlocked = Boolean(blockedCheck && !modelMissing && !engineUnavailable);
  const downloadingSelected = Boolean(
    downloading && model && downloading.modelId === model.id,
  );
  const percent =
    downloadingSelected && downloading && downloading.total && downloading.total > 0
      ? Math.min(100, Math.round((downloading.downloaded / downloading.total) * 100))
      : null;
  const isRecording = phase === 'recording';
  // Recording owns the button even if another model is downloading or a
  // settings action is busy; the user must always be able to stop.
  const isWorking = !isRecording && (phase === 'transcribing' || busy || downloadingSelected);
  const isDisabled =
    disabled || engineUnavailable || preflightBlocked || (!model && !isWorking && !isRecording);

  const title = engineUnavailable
    ? '当前桌面构建未启用本地语音引擎'
    : preflightBlocked
      ? `当前环境不满足语音条件：${blockedCheck?.detail ?? ''}`
      : isRecording
        ? '停止录音（Ctrl+Shift+M）'
        : downloadingSelected
          ? `正在下载语音模型${percent !== null ? ` ${percent}%` : ''}`
          : phase === 'transcribing'
            ? '正在转写…'
            : modelMissing
              ? `下载语音模型（${model ? formatBytes(model.sizeBytes) : ''}）`
              : '语音输入（Ctrl+Shift+M）';

  const handleClick = () => {
    if (engineUnavailable || preflightBlocked) return;
    if (isRecording) {
      void stop();
      return;
    }
    if (isWorking) return;
    if (modelMissing) {
      if (!model) return;
      const confirmed = window.confirm(
        `首次使用需要下载 ${formatBytes(model.sizeBytes)} 的中文语音模型。\n\n模型来自 Hugging Face，许可证：${model.license}。\n音频默认只在本机处理。是否继续？`,
      );
      if (!confirmed) return;
      void download().then((status) => {
        if (status) toast.success('语音模型已就绪，可以开始听写。');
      });
      return;
    }
    void toggle();
  };

  return (
    <div className={cn('pointer-events-auto relative inline-flex shrink-0 items-center gap-1.5', className)}>
      <button
        type="button"
        data-testid="dictation-button"
        aria-label={title}
        aria-pressed={isRecording}
        aria-keyshortcuts="Control+Shift+M"
        title={title}
        disabled={isDisabled || isWorking}
        onClick={handleClick}
        className={cn(
          'inline-flex items-center justify-center rounded-full border shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-surface)]',
          compact ? 'h-8 w-8' : 'h-9 w-9',
          isRecording
            ? 'border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-danger-strong)]'
            : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]',
          isDisabled && 'cursor-not-allowed opacity-50',
        )}
      >
        {isRecording ? (
          <Square className={cn('fill-current', compact ? 'h-3 w-3' : 'h-3.5 w-3.5')} />
        ) : downloadingSelected ? (
          <Loader2 className={cn('motion-safe:animate-spin', compact ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
        ) : phase === 'transcribing' || busy ? (
          <Loader2 className={cn('motion-safe:animate-spin', compact ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
        ) : modelMissing ? (
          <Download className={cn(compact ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
        ) : (
          <Mic className={cn(compact ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
        )}
      </button>
      {isRecording ? (
        <span className="inline-flex items-center gap-1 text-2xs font-medium text-[var(--color-danger-strong)]">
          <span className="h-1.5 w-1.5 motion-safe:animate-pulse rounded-full bg-[var(--color-danger)]" />
          录音中
        </span>
      ) : null}
      <span className="sr-only" role="status" aria-live="polite">
        {phase === 'recording'
          ? '正在录音'
          : phase === 'transcribing'
            ? '正在转写'
            : downloadingSelected
              ? '正在下载语音模型'
              : ''}
      </span>
    </div>
  );
};
