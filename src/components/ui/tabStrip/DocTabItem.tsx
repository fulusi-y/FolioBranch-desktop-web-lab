import React, { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import type { WorkspaceTabMeta } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';

export const DocTabItem: React.FC<{
  tab: WorkspaceTabMeta;
  active: boolean;
  isDirty: boolean;
  renaming: boolean;
  onActivate: () => void;
  onClose: () => void;
  onRename: (nextTitle: string) => void;
  onStartRename: () => void;
  onCancelRename: () => void;
  onRequestContextMenu: (event: React.MouseEvent) => void;
}> = ({
  tab,
  active,
  isDirty,
  renaming,
  onActivate,
  onClose,
  onRename,
  onStartRename,
  onCancelRename,
  onRequestContextMenu,
}) => {
  const [draftName, setDraftName] = useState('');

  useEffect(() => {
    if (renaming) {
      setDraftName(tab.title === '新笔记草稿' ? '' : tab.title);
    }
  }, [renaming, tab.title]);

  const commit = () => {
    const val = draftName.trim();
    onCancelRename();
    if (val) onRename(val);
  };

  return (
    <div
      data-tab-key={tab.key}
      onClick={onActivate}
      onAuxClick={(e) => {
        if (e.button === 1) {
          e.preventDefault();
          onClose();
        }
      }}
      onDoubleClick={onStartRename}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return;
        e.preventDefault();
        e.stopPropagation();
        onRequestContextMenu(e);
      }}
      title={`${tab.title}（文档 · 双击重命名 · 中键关闭 · 右键更多）`}
      className={cn(
        'group relative flex h-8 min-w-[108px] max-w-[176px] flex-[0_1_164px] cursor-pointer items-center gap-1.5 rounded-t-lg px-2.5 text-xs transition-colors',
        active
          ? 'bg-[var(--color-surface)] text-[var(--color-text)] font-medium shadow-xs ring-1 ring-[var(--color-border)]/80 ring-[var(--color-border-subtle)]'
          : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/70 dark:hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text)]'
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-0 h-[2px] rounded-full bg-[var(--color-accent)]"
        />
      ) : null}
      <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]" />
      {renaming ? (
        <input
          autoFocus
          type="text"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) commit();
            if (e.key === 'Escape') onCancelRename();
          }}
          className="w-28 rounded bg-[var(--color-bg)] px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
        />
      ) : (
        <span className="min-w-0 flex-1 truncate whitespace-nowrap">{tab.title}</span>
      )}

      {/* VS Code / Obsidian pattern: unsaved dot swaps cleanly to close button on hover */}
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        {isDirty ? (
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)] transition-opacity',
              'group-hover:opacity-0'
            )}
            title="未保存（按 ⌘S 保存提交）"
          />
        ) : null}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className={cn(
            'absolute inset-0 flex items-center justify-center rounded text-[var(--color-text-faint)] transition-opacity hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface)]/10 dark:hover:text-[var(--color-text)]',
            active
              ? isDirty
                ? 'opacity-0 group-hover:opacity-100'
                : 'opacity-70 hover:opacity-100'
              : 'opacity-0 group-hover:opacity-100'
          )}
          aria-label={`关闭 ${tab.title}`}
          title={`关闭 ${tab.title}`}
        >
          <X className="h-3 w-3" />
        </button>
      </span>
    </div>
  );
};
