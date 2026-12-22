import React from 'react';
import { FileText, X } from 'lucide-react';
import { BrandMark } from '../../../../components/ui/BrandLogo';
import { cn } from '../../../../lib/utils';
import { FIELD_INPUT_CLASS } from '../constants';
import type { ExtensionSimulatorState } from '../hooks/useExtensionSimulator';

interface FloatingComposerProps {
  simulator: ExtensionSimulatorState;
}

export const FloatingComposer: React.FC<FloatingComposerProps> = ({ simulator }) => {
  const {
    simClipType,
    simNoteTitle,
    setSimNoteTitle,
    simSelectedText,
    setSimSelectedText,
    handleExtractSandboxArticle,
    simComment,
    setSimComment,
    setSimComposerOpen,
    simSubmitting,
    submitSimClip,
  } = simulator;

  return (
    <div className="w-[320px] max-w-[calc(100vw-48px)] overflow-hidden rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] shadow-[var(--shadow-lg)]">
      <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3.5 py-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text)]">
          <BrandMark size={16} />
          <span>{simClipType === 'note' ? '剪藏结构化笔记' : '悬浮速记'}</span>
          {simClipType === 'note' ? (
            <span className="rounded bg-[var(--color-highlight-soft)] px-1 py-px text-2xs font-semibold text-[var(--color-highlight-strong)]">
              Pro
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setSimComposerOpen(false)}
          className="rounded-md p-0.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          aria-label="收起悬浮卡片"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="space-y-2.5 p-3">
        {simClipType === 'note' ? (
          <input
            type="text"
            value={simNoteTitle}
            onChange={(e) => setSimNoteTitle(e.target.value)}
            placeholder="笔记标题…"
            className={cn(FIELD_INPUT_CLASS, 'bg-[var(--color-surface)]')}
          />
        ) : null}
        {simSelectedText ? (
          <div className="relative max-h-20 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2 pr-6 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {simSelectedText}
            <button
              type="button"
              onClick={() => setSimSelectedText('')}
              className="absolute top-1 right-1 rounded p-0.5 text-[var(--color-text-faint)] transition-colors hover:text-[var(--color-text)]"
              title="移除摘录"
              aria-label="移除摘录"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleExtractSandboxArticle}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-2 text-xs font-medium text-[var(--color-accent-strong)] transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-faint)]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>提取示例正文</span>
          </button>
        )}
        <textarea
          rows={3}
          value={simComment}
          onChange={(e) => setSimComment(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              submitSimClip(false);
            }
          }}
          placeholder={simSelectedText ? '补充一句话批注（可选）…' : '输入速记想法…'}
          className="w-full resize-none rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-2 text-xs leading-relaxed text-[var(--color-text)] transition-colors focus:border-[var(--color-accent)] focus:outline-none"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-2xs text-[var(--color-text-faint)]">⌘/Ctrl + Enter</span>
          <button
            type="button"
            disabled={simSubmitting || (!simComment.trim() && !simSelectedText.trim())}
            onClick={() => submitSimClip(false)}
            className="rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] disabled:opacity-45 whitespace-nowrap"
          >
            {simSubmitting ? '存入中…' : simClipType === 'note' ? '剪藏为笔记' : '存入小记'}
          </button>
        </div>
      </div>
    </div>
  );
};
