import React from 'react';
import {
  ChevronsDownUp,
  FilePlus2,
  FolderPlus,
  LocateFixed,
  Search,
  X,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { WorkspaceExplorerState } from './useWorkspaceExplorerController';

interface ExplorerToolbarProps {
  explorer: WorkspaceExplorerState;
}

export const ExplorerToolbar: React.FC<ExplorerToolbarProps> = ({ explorer }) => {
  const {
    notes,
    folders,
    focusedFolderId,
    setFocusedFolderId,
    filterOpen,
    setFilterOpen,
    filterQuery,
    setFilterQuery,
    filterInputRef,
    activeNoteId,
    activeDraftKey,
    actions,
    revealActiveFile,
    onCreateDraftInFolder,
  } = explorer;
  const hasActiveDoc = Boolean(activeNoteId || activeDraftKey);

  return (
    <>
      {/* Explorer Section Header + Micro-Toolbar */}
      <div className="mb-1.5 flex items-center justify-between px-1.5">
        <button
          type="button"
          onClick={() => setFocusedFolderId(null)}
          className="flex items-center gap-1.5 text-2xs font-semibold tracking-wide text-[var(--color-text-faint)] transition-colors hover:text-[var(--color-text)]"
          title="点击取消文件夹选中（新建默认落在根目录）"
        >
          <span>工作区文件</span>
          <span className="font-normal text-[var(--color-text-muted)] tabular-nums">{notes.length}</span>
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => {
              if (filterOpen) {
                setFilterQuery('');
                setFilterOpen(false);
              } else {
                setFilterOpen(true);
              }
            }}
            className={cn(
              'rounded p-1 transition-colors',
              filterOpen || filterQuery
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
                : 'text-[var(--color-text-faint)] hover:bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]'
            )}
            title="筛选文件与文件夹"
            aria-label="筛选文件与文件夹"
          >
            <Search className="h-3 w-3" />
          </button>

          {hasActiveDoc ? (
            <button
              type="button"
              onClick={revealActiveFile}
              className="rounded p-1 text-[var(--color-text-faint)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] hover:text-[var(--color-accent-strong)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-accent)]"
              title="定位当前打开的文件"
              aria-label="定位当前打开的文件"
            >
              <LocateFixed className="h-3 w-3" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => actions.collapseAll(folders.map((f) => f.id))}
            className="rounded p-1 text-[var(--color-text-faint)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
            title="全部折叠"
            aria-label="全部折叠"
          >
            <ChevronsDownUp className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={() => onCreateDraftInFolder(focusedFolderId)}
            className="rounded p-1 text-[var(--color-text-faint)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] hover:text-[var(--color-accent-strong)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-accent)]"
            title={focusedFolderId ? '在当前选中文件夹新建笔记' : '在根目录新建笔记'}
            aria-label={focusedFolderId ? '在当前选中文件夹新建笔记' : '在根目录新建笔记'}
          >
            <FilePlus2 className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={() => actions.startCreate(focusedFolderId)}
            className="rounded p-1 text-[var(--color-text-faint)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
            title={focusedFolderId ? '在当前选中文件夹新建子文件夹' : '在根目录新建文件夹'}
            aria-label={focusedFolderId ? '在当前选中文件夹新建子文件夹' : '在根目录新建文件夹'}
          >
            <FolderPlus className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Compact Inline Tree Filter */}
      {filterOpen ? (
        <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2 py-1">
          <Search className="h-3 w-3 shrink-0 text-[var(--color-text-faint)]" />
          <input
            ref={filterInputRef}
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setFilterQuery('');
                setFilterOpen(false);
              }
            }}
            placeholder="快速筛选文件或目录…"
            aria-label="快速筛选文件或目录"
            className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
          />
          {filterQuery ? (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              className="text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
              title="清空筛选"
              aria-label="清空筛选"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Inline root folder create input */}
      {actions.creatingParentId === null ? (
        <div className="mb-1.5 px-1">
          <input
            autoFocus
            value={actions.newFolderName}
            onChange={(e) => actions.setNewFolderName(e.target.value)}
            onBlur={actions.submitCreate}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) actions.submitCreate();
              if (e.key === 'Escape') actions.cancelCreate();
            }}
            placeholder="输入文件夹名，回车创建…"
            className="w-full rounded-md border border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] bg-[var(--color-surface)] px-2.5 py-1 text-xs focus:outline-none"
          />
        </div>
      ) : null}
    </>
  );
};
