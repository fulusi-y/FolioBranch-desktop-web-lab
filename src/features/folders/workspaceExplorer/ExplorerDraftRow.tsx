import React from 'react';
import { FileText } from 'lucide-react';
import type { WorkspaceTabMeta } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';
import type { WorkspaceExplorerState } from './useWorkspaceExplorerController';

interface ExplorerDraftRowProps {
  tab: WorkspaceTabMeta;
  explorer: WorkspaceExplorerState;
}

export const ExplorerDraftRow: React.FC<ExplorerDraftRowProps> = ({ tab, explorer }) => {
  const {
    normalizedQuery,
    activeDraftKey,
    dirtyMap,
    isEditorial,
    activeItemRef,
    onActivateDocTab,
    setMenu,
  } = explorer;

  if (normalizedQuery && !tab.title.toLowerCase().includes(normalizedQuery)) return null;
  const isActive = activeDraftKey === tab.key;
  const isDirty = Boolean(dirtyMap[tab.key]);

  return (
    <div
      ref={isActive ? activeItemRef : undefined}
      onClick={() => onActivateDocTab(tab.key)}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setMenu({ kind: 'draft', tab, x: event.clientX, y: event.clientY });
      }}
      title={`${tab.title}（未保存草稿）`}
      className={cn(
        'group relative flex cursor-pointer items-center justify-between gap-1.5 transition-all',
        isEditorial ? 'py-2 pl-2.5 pr-1 text-xs' : 'rounded-lg px-2 py-1.5 text-xs',
        isActive
          ? cn(
              'text-[var(--color-text)] font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2.5px] before:rounded-full before:bg-[var(--color-accent)]',
              !isEditorial && 'bg-[var(--color-surface)] shadow-2xs ring-1 ring-[var(--color-border)]'
            )
          : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]/80'
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 pl-4">
        <FileText
          className={cn(
            'h-3.5 w-3.5 shrink-0',
            isActive
              ? 'text-[var(--color-accent)]'
              : 'text-[color-mix(in_srgb,var(--color-accent)_60%,transparent)] dark:text-[color-mix(in_srgb,var(--color-accent)_60%,transparent)]'
          )}
        />
        <span className="truncate italic">{tab.title}</span>
      </div>
      <span
        className={cn(
          'h-1.5 w-1.5 shrink-0 rounded-full',
          isDirty ? 'bg-[var(--color-highlight)]' : 'bg-[color-mix(in_srgb,var(--color-accent)_65%,transparent)]'
        )}
        title={isDirty ? '未保存（按 ⌘S 保存提交）' : '空白草稿'}
      />
    </div>
  );
};
