import React, { useMemo } from 'react';
import { Folder, Inbox, X } from 'lucide-react';
import { toast } from 'sonner';
import { dispatchDataChanged } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import { flattenFolders } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { MoveNoteDialogProps } from './folderTreeTypes';

export const MoveNoteDialog: React.FC<MoveNoteDialogProps> = ({ note, folders, onClose, onMoved }) => {
  const flat = useMemo(() => flattenFolders(folders), [folders]);
  if (!note) return null;

  const moveTo = async (folderId: string | null) => {
    try {
      await api.updateNote(note.id, { folderId });
      dispatchDataChanged();
      onMoved();
      onClose();
      toast.success('已移动笔记');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '移动失败');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            移动「{note.displayTitle}」
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
            title="关闭"
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 space-y-0.5 overflow-y-auto">
          <button
            type="button"
            onClick={() => moveTo(null)}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors hover:bg-[var(--color-surface-subtle)]',
              note.folderId === null && 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
            )}
          >
            <Inbox className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
            <span>根目录（不归入文件夹）</span>
          </button>

          {flat.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => moveTo(f.id)}
              style={{ paddingLeft: `${12 + f.depth * 16}px` }}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg pr-3 py-2 text-left text-xs transition-colors hover:bg-[var(--color-surface-subtle)]',
                note.folderId === f.id && 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              )}
            >
              <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
              <span className="truncate">{f.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
