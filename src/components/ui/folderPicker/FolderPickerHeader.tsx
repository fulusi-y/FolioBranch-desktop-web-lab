import React from 'react';
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import type { FolderPickerState } from './useFolderPicker';

interface FolderPickerHeaderProps {
  picker: FolderPickerState;
  folderCount: number;
}

export const FolderPickerHeader: React.FC<FolderPickerHeaderProps> = ({
  picker,
  folderCount,
}) => {
  const {
    query,
    matchCount,
    allParentKeys,
    isAllExpanded,
    toggleExpandAll,
  } = picker;

  return (
    <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-3 py-2">
      <div className="flex items-center gap-1.5">
        <span className="text-2xs font-medium text-[var(--color-text-muted)]">
          移动到文件夹
        </span>
        <span className="text-[var(--color-border-strong)]">·</span>
        <span className="font-mono text-2xs tabular-nums text-[var(--color-text-faint)]">
          {query.trim() ? `${matchCount} 匹配` : `${folderCount} 个目录`}
        </span>
      </div>

      {allParentKeys.length > 0 && !query.trim() ? (
        <button
          type="button"
          onClick={toggleExpandAll}
          title={isAllExpanded ? '全部折叠' : '全部展开'}
          className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-2xs text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
        >
          {isAllExpanded ? (
            <>
              <ChevronsDownUp className="h-3 w-3" />
              <span>折叠</span>
            </>
          ) : (
            <>
              <ChevronsUpDown className="h-3 w-3" />
              <span>展开</span>
            </>
          )}
        </button>
      ) : null}
    </div>
  );
};
