import React from 'react';
import { Search, X } from 'lucide-react';

interface FolderPickerSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
}

export const FolderPickerSearch: React.FC<FolderPickerSearchProps> = ({
  query,
  onQueryChange,
}) => {
  return (
    <div className="border-b border-[var(--color-border-subtle)] px-2.5 py-2">
      <div className="flex items-center gap-1.5 rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-1.5 ring-1 ring-transparent focus-within:ring-[color-mix(in_srgb,var(--color-accent)_40%,transparent)]">
        <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="搜索文件夹路径…"
          className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="rounded p-0.5 text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
            aria-label="清空搜索"
            title="清空搜索"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
