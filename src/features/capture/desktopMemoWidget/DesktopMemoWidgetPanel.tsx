import React from 'react';
import { invoke } from '@tauri-apps/api/core';
import {
  ChevronDown,
  GripHorizontal,
  PanelTopOpen,
  Send,
  StickyNote,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { DesktopMemoWidgetState } from './useDesktopMemoWidget';

interface DesktopMemoWidgetPanelProps {
  widget: DesktopMemoWidgetState;
}

export const DesktopMemoWidgetPanel: React.FC<DesktopMemoWidgetPanelProps> = ({ widget }) => {
  const {
    draft,
    setDraft,
    submitting,
    notice,
    setNotice,
    textareaRef,
    beginDrag,
    handleSubmit,
    collapse,
  } = widget;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-md">
      <div
        onMouseDown={(event) => {
          if ((event.target as HTMLElement).closest('button')) return;
          beginDrag(event);
        }}
        className="flex h-10 shrink-0 cursor-grab select-none items-center gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-3 active:cursor-grabbing"
      >
        <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
        <StickyNote className="h-3.5 w-3.5 shrink-0 text-[var(--color-highlight)]" />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--color-text)]">
          快速小记
        </span>
        <button
          type="button"
          title="打开 FolioBranch"
          aria-label="打开 FolioBranch 主窗口"
          onClick={() => {
            void invoke('desktop_widget_open_main').catch(() => {});
          }}
          className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        >
          <PanelTopOpen className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="收起（Esc）"
          aria-label="收起小记挂件"
          onClick={collapse}
          className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-3 pb-2.5 pt-2">
        <textarea
          ref={textareaRef}
          value={draft}
          aria-label="小记内容"
          placeholder="记下此刻的想法…"
          spellCheck={false}
          onChange={(event) => {
            setDraft(event.target.value);
            if (notice?.kind === 'error') setNotice(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void handleSubmit();
            }
          }}
          className="min-h-0 flex-1 resize-none bg-transparent text-xs leading-6 text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
        />

        <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-2">
          <div className="flex min-w-0 items-center gap-1.5 text-2xs text-[var(--color-text-faint)]">
            {notice ? (
              <span
                role={notice.kind === 'error' ? 'alert' : 'status'}
                className={cn(
                  'truncate',
                  notice.kind === 'error'
                    ? 'text-[var(--color-danger)]'
                    : 'text-[var(--color-highlight-strong)]'
                )}
              >
                {notice.text}
              </span>
            ) : (
              <>
                <kbd className="rounded border border-[var(--color-border)] px-1 py-px font-mono text-2xs leading-none">
                  Ctrl
                </kbd>
                <span>+</span>
                <kbd className="rounded border border-[var(--color-border)] px-1 py-px font-mono text-2xs leading-none">
                  Enter
                </kbd>
                <span className="truncate">记下 · Esc 收起</span>
              </>
            )}
          </div>
          <button
            type="button"
            disabled={submitting || !draft.trim()}
            onClick={() => void handleSubmit()}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-[var(--color-highlight)] px-2.5 text-xs font-medium text-[var(--color-on-highlight)] transition-colors hover:bg-[var(--color-highlight-strong)] disabled:border disabled:border-[var(--color-border)] disabled:bg-[var(--color-surface-subtle)] disabled:text-[var(--color-text-muted)]"
          >
            <Send className="h-3 w-3" />
            <span>{submitting ? '保存中…' : '记下'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
