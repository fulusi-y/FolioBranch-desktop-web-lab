import React from 'react';
import { Check, HardDrive } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface FolderPickerRootItemProps {
  selectedFolderId: string | null;
  workspaceName: string;
  onSelectFolder: (folderId: string | null) => void;
}

export const FolderPickerRootItem: React.FC<FolderPickerRootItemProps> = ({
  selectedFolderId,
  workspaceName,
  onSelectFolder,
}) => {
  return (
    <div className="border-b border-[var(--color-border-subtle)] p-1.5">
      <button
        type="button"
        onClick={() => onSelectFolder(null)}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors',
          selectedFolderId === null
            ? 'bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)] text-[var(--color-accent)] font-medium'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)]'
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <HardDrive
            className={cn(
              'h-3.5 w-3.5 shrink-0',
              selectedFolderId === null ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]'
            )}
          />
          <span className="truncate">{workspaceName}</span>
          <span className="shrink-0 text-2xs font-normal text-[var(--color-text-faint)]">/ 根目录</span>
        </span>
        {selectedFolderId === null ? (
          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
        ) : null}
      </button>
    </div>
  );
};
