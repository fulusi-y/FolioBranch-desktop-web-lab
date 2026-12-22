import React from 'react';
import {
  Clock,
  FileText,
  Hash,
  StickyNote,
  Trash2,
} from 'lucide-react';
import type { MainNavView, WorkspaceTabMeta } from '../../../hooks/usePrefs';
import type { FolderDTO, LabelDTO, NoteListItemDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { AppIcon } from '../../../registries/iconPacks';
import { WorkspaceExplorerTree } from '../../folders/WorkspaceExplorerTree';

interface AppSidebarNavProps {
  activeTab: string;
  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  labels: LabelDTO[];
  docTabs: WorkspaceTabMeta[];
  dirtyMap: Record<string, boolean>;
  memoCount: number;
  trashCount: number;
  isViewingDoc: boolean;
  onSelectView: (view: MainNavView) => void;
  onOpenNote: (noteId: string) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab?: (tabKey: string) => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
}

export const AppSidebarNav: React.FC<AppSidebarNavProps> = ({
  activeTab,
  folders,
  notes,
  labels,
  docTabs,
  dirtyMap,
  memoCount,
  trashCount,
  isViewingDoc,
  onSelectView,
  onOpenNote,
  onActivateDocTab,
  onCloseDocTab,
  onCreateDraftInFolder,
  onDropNoteToFolder,
  onTogglePin,
  onToggleArchive,
  onDelete,
}) => {
  return (
    <div className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-4">
      <nav className="space-y-0.5">
        <button
          type="button"
          onClick={() => onSelectView('today')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
            activeTab === 'today'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <span className="flex items-center gap-2">
            <AppIcon name="today" className="h-4 w-4 text-[var(--color-info)]" />
            <span>今日</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('memo')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
            activeTab === 'memo'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <span className="flex items-center gap-2">
            <StickyNote className="h-4 w-4 text-[var(--color-highlight)]" />
            <span>小记</span>
          </span>
          <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{memoCount || ''}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('labels')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
            activeTab === 'labels'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <span className="flex items-center gap-2">
            <Hash className="h-4 w-4 text-[var(--color-info)]" />
            <span>标签管理</span>
          </span>
          <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{labels.length || ''}</span>
        </button>

        {/* Subtle return-to-editor entry when viewing a utility space while docs are open */}
        {!isViewingDoc && docTabs.length > 0 ? (
          <button
            type="button"
            onClick={() => onActivateDocTab(docTabs[docTabs.length - 1].key)}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-[var(--color-accent-strong)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">返回编辑中的文档</span>
            </span>
            <span className="text-2xs tabular-nums opacity-80">{docTabs.length}</span>
          </button>
        ) : null}
      </nav>

      <div className="border-t border-[var(--color-border)] pt-3">
        {/* Unified File & Folder Explorer Tree */}
        <WorkspaceExplorerTree
          folders={folders}
          notes={notes}
          docTabs={docTabs}
          activeTab={activeTab}
          dirtyMap={dirtyMap}
          onOpenNote={onOpenNote}
          onActivateDocTab={onActivateDocTab}
          onCloseDocTab={onCloseDocTab}
          onCreateDraftInFolder={onCreateDraftInFolder}
          onDropNoteToFolder={onDropNoteToFolder}
          onTogglePin={onTogglePin}
          onToggleArchive={onToggleArchive}
          onDelete={onDelete}
        />
      </div>

      {/* Version & Archive Section */}
      <div className="border-t border-[var(--color-border)] pt-3 space-y-0.5">
        <button
          type="button"
          onClick={() => onSelectView('timeline')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
            activeTab === 'timeline'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <span className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
            <span>全局时间线</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('trash')}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
            activeTab === 'trash'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <span className="flex items-center gap-2">
            <Trash2 className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
            <span>回收站</span>
          </span>
          {trashCount > 0 ? <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{trashCount}</span> : null}
        </button>
      </div>
    </div>
  );
};
