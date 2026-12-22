import React from 'react';
import { FolderPlus } from 'lucide-react';
import type { FolderPickerState } from './useFolderPicker';

interface FolderPickerFooterProps {
  picker: FolderPickerState;
  selectedFolderId: string | null;
}

export const FolderPickerFooter: React.FC<FolderPickerFooterProps> = ({
  picker,
  selectedFolderId,
}) => {
  const {
    creating,
    setCreating,
    newName,
    setNewName,
    savingFolder,
    handleCreateQuickFolder,
  } = picker;

  return (
    <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg)]/75 bg-[var(--color-bg)] p-2">
      {creating ? (
        <div className="flex items-center gap-1.5">
          <input
            autoFocus
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleCreateQuickFolder();
              if (e.key === 'Escape') {
                setCreating(false);
                setNewName('');
              }
            }}
            placeholder={selectedFolderId ? '在当前目录下新建子文件夹…' : '在工作区根目录新建文件夹…'}
            className="min-w-0 flex-1 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
          />
          <button
            type="button"
            disabled={!newName.trim() || savingFolder}
            onClick={handleCreateQuickFolder}
            className="rounded-lg bg-[var(--color-accent)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:opacity-40"
          >
            新建
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border-subtle)]/80 hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
        >
          <FolderPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          <span>{selectedFolderId ? '在当前目录新建子文件夹并移入…' : '在根目录新建文件夹并移入…'}</span>
        </button>
      )}
    </div>
  );
};
