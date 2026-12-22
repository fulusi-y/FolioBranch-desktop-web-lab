import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { FolderTreeList } from './FolderTreeList';
import type { FolderRailProps } from './folderTreeTypes';

export const FolderRail: React.FC<FolderRailProps> = ({
  folders,
  rootNoteCount,
  totalNoteCount,
  trashCount,
  subView,
  selectedFolderId,
  onSelectFolder,
  onSelectSubView,
  onDropNoteToFolder,
}) => {
  return (
    <aside className="flex h-full w-full flex-col border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-bg)_82%,transparent)] backdrop-blur-sm md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        <FolderTreeList
          folders={folders}
          rootNoteCount={rootNoteCount}
          totalNoteCount={totalNoteCount}
          selectedFolderId={selectedFolderId}
          isFolderSelectionActive={subView === 'folder'}
          showAllNotesItem
          onSelectFolder={(folderId) => {
            onSelectSubView('folder');
            onSelectFolder(folderId);
          }}
          onCreatedFolder={(folderId) => {
            onSelectSubView('folder');
            onSelectFolder(folderId);
          }}
          onDropNoteToFolder={onDropNoteToFolder}
          hoverItemClassName="hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]"
        />

        {/* Auxiliary Group (Timeline & Trash) */}
        <div className="mt-6 border-t border-[var(--color-border)] pt-4">
          <div className="mb-1.5 px-2">
            <span className="text-2xs font-medium text-[var(--color-text-faint)]">辅助</span>
          </div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => onSelectSubView('timeline')}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
                subView === 'timeline'
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]'
              )}
            >
              <span className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                <span>时间线</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSubView('trash')}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors',
                subView === 'trash'
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]'
              )}
            >
              <span className="flex items-center gap-2">
                <Trash2 className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                <span>回收站</span>
              </span>
              {trashCount > 0 ? (
                <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{trashCount}</span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
