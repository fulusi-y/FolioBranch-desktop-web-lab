import React from 'react';
import { ListTree, X } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { OutlineHeading } from '../noteWorkspaceTypes';
import type { NoteLayoutState } from '../useNoteLayout';

interface NoteOutlinePanelProps {
  rightDrawer: NoteLayoutState['rightDrawer'];
  setRightDrawer: NoteLayoutState['setRightDrawer'];
  zenMode: boolean;
  zenWideLayout: boolean;
  outlineDock: NoteLayoutState['outlineDock'];
  outlinePanelLeft: number;
  outlinePanelTop: number;
  outline: OutlineHeading[];
  jumpToOutlineHeading: (heading: OutlineHeading) => void;
  charCount: number;
  lineCount: number;
  readMins: number;
}

export const NoteOutlinePanel: React.FC<NoteOutlinePanelProps> = ({
  rightDrawer,
  setRightDrawer,
  zenMode,
  zenWideLayout,
  outlineDock,
  outlinePanelLeft,
  outlinePanelTop,
  outline,
  jumpToOutlineHeading,
  charCount,
  lineCount,
  readMins,
}) => {
  if (rightDrawer !== 'outline') return null;
  return (
    <>
    {zenMode ? (
      !zenWideLayout ? (
        <div
          aria-hidden="true"
          data-testid="zen-outline-scrim"
          onClick={() => setRightDrawer('none')}
          className="fixed inset-0 z-40 bg-[var(--color-overlay)] backdrop-blur-[1px]"
        />
      ) : null
    ) : !(outlineDock?.canDock ?? false) ? (
      <div
        aria-hidden="true"
        data-testid="outline-drawer-scrim"
        onClick={() => setRightDrawer('none')}
        style={{ top: outlineDock?.top ?? 44 }}
        className="absolute inset-x-0 bottom-0 z-30 bg-[var(--color-overlay)] backdrop-blur-[1px]"
      />
    ) : null}
  <aside
    id="note-outline-rail"
    aria-label="文档大纲面板"
    data-placement={
      zenMode ? (zenWideLayout ? 'floating' : 'drawer') : outlineDock?.canDock ? 'docked' : 'drawer'
    }
    style={
      zenMode && zenWideLayout
        ? { left: outlinePanelLeft, top: outlinePanelTop }
        : !zenMode && outlineDock?.canDock
          ? { left: outlineDock.left, top: outlineDock.top, bottom: 16 }
          : !zenMode
            ? { top: outlineDock?.top ?? 44 }
            : undefined
    }
    className={cn(
      'flex shrink-0 flex-col bg-[var(--color-surface-muted)]',
      zenMode
        ? zenWideLayout
          ? 'fixed bottom-4 z-40 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[var(--color-border)] shadow-2xl'
          : 'fixed inset-y-0 right-0 z-50 w-[min(320px,88vw)] border-l border-[var(--color-border)] shadow-2xl'
        : outlineDock?.canDock
          ? 'absolute z-30 w-64 overflow-hidden rounded-xl border border-[var(--color-border)] shadow-lg'
          : 'absolute right-0 bottom-0 z-40 w-[min(320px,88vw)] border-l border-[var(--color-border)] shadow-2xl',
    )}
  >
    <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-4">
      <div className="flex min-w-0 items-center gap-2">
        <ListTree className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
        <span className="font-serif-editorial text-[15px] font-medium text-[var(--color-text)]">
          文档大纲
        </span>
        {outline.length > 0 ? (
          <span className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs text-[var(--color-text-muted)] tabular-nums">
            {outline.length}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => setRightDrawer('none')}
        className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
        aria-label="关闭文档大纲"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
      {outline.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/50 p-3">
          <p className="text-xs font-medium text-[var(--color-text)]">还没有标题</p>
          <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            正文中使用 <code className="font-mono text-2xs">#</code> /{' '}
            <code className="font-mono text-2xs">##</code> 标题后，大纲会自动生成。
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {outline.map((h, i) => (
            <button
              key={`${h.line}-${i}`}
              type="button"
              onClick={() => jumpToOutlineHeading(h)}
              style={{ paddingLeft: `${(h.level - 1) * 12 + 8}px` }}
              className="flex w-full items-center justify-between gap-2 rounded-md py-1.5 pr-2 text-left text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
              title={`跳转到：${h.text}`}
            >
              <span className={cn('truncate', h.level === 1 && 'font-semibold text-[var(--color-text)]')}>
                {h.text}
              </span>
              <span className="shrink-0 font-mono text-2xs text-[var(--color-text-muted)] tabular-nums">L{h.line}</span>
            </button>
          ))}
        </div>
      )}
    </div>
    <div className="border-t border-[var(--color-border)] px-4 py-2.5 text-2xs text-[var(--color-text-muted)] tabular-nums">
      {charCount > 0 ? `${charCount} 字 · ${lineCount} 行 · 约 ${readMins} 分钟阅读` : '空白草稿'}
    </div>
  </aside>
    </>
  );
};
