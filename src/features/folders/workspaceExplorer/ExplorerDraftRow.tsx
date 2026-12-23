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
    setFocusedFolderId,
    onActivateDocTab,
    setMenu,
  } = explorer;

  if (normalizedQuery && !tab.title.toLowerCase().includes(normalizedQuery)) return null;
  const isActive = activeDraftKey === tab.key;
  const isDirty = Boolean(dirtyMap[tab.key]);

  return (
    <div
      ref={isActive ? activeItemRef : undefined}
      onClick={() => {
        setFocusedFolderId(null);
        onActivateDocTab(tab.key);
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setMenu({ kind: 'draft', tab, x: event.clientX, y: event.clientY });
      }}
      title={`${tab.title}（未保存草稿）`}
      className={cn(
        'group relative flex cursor-pointer items-center justify-between gap-1.5 transition-all duration-150',
        isEditorial ? 'py-2 pl-2 pr-1 text-xs' : 'rounded-[8px] px-2 py-1.5 text-xs',
        isActive
          ? cn(
              'font-medium',
              isEditorial
                ? 'bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] text-[var(--color-text)]'
                : 'bg-[color-mix(in_srgb,var(--color-accent)_11%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)] dark:text-[var(--color-text)]'
            )
          : 'text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_4.5%,transparent)] hover:text-[var(--color-text)]'
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <FileText
          className={cn(
            'h-3.5 w-3.5 shrink-0',
            isActive
              ? 'text-[var(--color-accent)]'
              : 'text-[color-mix(in_srgb,var(--color-accent)_60%,transparent)]'
          )}
        />
        <span className="truncate italic">{tab.title}</span>
      </div>
      {isDirty ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-highlight)]"
          title="未保存（按 ⌘S 保存提交）"
        />
      ) : null}
    </div>
  );
};
