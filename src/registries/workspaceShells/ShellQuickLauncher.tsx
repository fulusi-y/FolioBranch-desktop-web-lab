import React from 'react';
import {
  Check,
  FileText,
  Plus,
  StickyNote,
} from 'lucide-react';
import { SPACE_TAB_META } from '../../components/ui/TabStrip';
import type {
  ClosableSpaceView,
  MainNavView,
} from '../../hooks/usePrefs';
import { cn } from '../../lib/utils';

interface ShellQuickLauncherProps {
  open: boolean;
  alignRight: boolean;
  openSpaceTabs: ClosableSpaceView[];
  countForSpace: (space: ClosableSpaceView) => number | null;
  onToggle: () => void;
  onClose: () => void;
  onSelectSpace: (space: MainNavView) => void;
  onCreateDraftNote: () => void;
  onOpenQuickCapture: () => void;
}

export const ShellQuickLauncher: React.FC<ShellQuickLauncherProps> = ({
  open,
  alignRight,
  openSpaceTabs,
  countForSpace,
  onToggle,
  onClose,
  onSelectSpace,
  onCreateDraftNote,
  onOpenQuickCapture,
}) => {
  const launcherViews: ClosableSpaceView[] = ['memo', 'notes', 'labels', 'timeline', 'trash', 'settings'];

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
          open
            ? 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs'
            : 'border-transparent text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/80 dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
        )}
        aria-label="快速新建或打开视图"
        title="快速新建或打开视图"
        aria-expanded={open}
      >
        <Plus className="h-4 w-4" />
      </button>

      {open ? (
        <div
          className={cn(
            'absolute top-10 z-50 w-60 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-xl',
            alignRight ? 'right-0' : 'left-0'
          )}
        >
          <div className="px-2.5 pb-1 pt-1.5 text-2xs font-medium text-[var(--color-text-faint)]">快速新建</div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenQuickCapture();
            }}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
          >
            <span className="flex items-center gap-2">
              <StickyNote className="h-3.5 w-3.5 text-[var(--color-highlight)]" />
              <span>新建小记</span>
            </span>
            <span className="text-2xs text-[var(--color-text-faint)]">对话框</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onCreateDraftNote();
            }}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <span>新建笔记</span>
            </span>
            <span className="text-2xs text-[var(--color-text-faint)]">未归夹</span>
          </button>

          <div className="my-1.5 border-t border-[var(--color-border-subtle)]" />

          <div className="px-2.5 pb-1 pt-1 text-2xs font-medium text-[var(--color-text-faint)]">打开视图</div>
          {launcherViews.map((space) => {
            const meta = SPACE_TAB_META[space];
            const Icon = meta.icon;
            const isOpen = openSpaceTabs.includes(space);
            const count = countForSpace(space);
            return (
              <button
                key={space}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectSpace(space);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
              >
                <span className="flex items-center gap-2">
                  <Icon className={cn('h-3.5 w-3.5', meta.iconClass)} />
                  <span>{meta.label}</span>
                  {count !== null ? (
                    <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{count}</span>
                  ) : null}
                </span>
                {isOpen ? <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </>
  );
};
