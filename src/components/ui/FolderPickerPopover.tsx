import React from 'react';
import { TreeView } from './TreeView';
import { FolderPickerFooter } from './folderPicker/FolderPickerFooter';
import { FolderPickerHeader } from './folderPicker/FolderPickerHeader';
import { FolderPickerRootItem } from './folderPicker/FolderPickerRootItem';
import { FolderPickerSearch } from './folderPicker/FolderPickerSearch';
import type { FolderPickerPopoverProps } from './folderPicker/folderPickerModel';
import { useFolderPicker } from './folderPicker/useFolderPicker';
import { Check } from 'lucide-react';

export type { FolderPickerPopoverProps };

/**
 * High-craft Folder Picker Popover built on shadcn-style TreeView:
 * - Sticky live search filtering across 60+ nested folders with ancestor auto-expansion
 * - Explicit Workspace Root (工作区根目录 · 未归夹) header section with clean hairline divider
 * - Collapsible tree with vertical indent guide lines & Expand All / Collapse All toggle
 * - Inline quick folder creation under current selection or workspace root
 */
export const FolderPickerPopover: React.FC<FolderPickerPopoverProps> = ({
  folders,
  selectedFolderId,
  workspaceName = '当前工作区',
  onSelectFolder,
}) => {
  const picker = useFolderPicker({ folders, selectedFolderId, onSelectFolder });
  const {
    query,
    setQuery,
    scrollContainerRef,
    filtered,
    effectiveExpanded,
    handleToggleExpand,
  } = picker;

  return (
    <div className="absolute left-0 top-full z-40 mt-1.5 flex w-80 flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl">
      {/* Header: Title + Folder Count + Expand/Collapse Toggle */}
      <FolderPickerHeader picker={picker} folderCount={folders.length} />

      {/* Sticky Search Input */}
      <FolderPickerSearch query={query} onQueryChange={setQuery} />

      {/* Workspace Root Item (Clear semantic boundary: Root == Active Workspace) */}
      <FolderPickerRootItem
        selectedFolderId={selectedFolderId}
        workspaceName={workspaceName}
        onSelectFolder={onSelectFolder}
      />

      {/* Scrollable shadcn-style Folder Tree */}
      <div ref={scrollContainerRef} className="max-h-72 overflow-y-auto p-1.5">
        <TreeView
          items={filtered}
          selectedId={selectedFolderId}
          expandedIds={effectiveExpanded}
          onToggleExpand={handleToggleExpand}
          onSelect={(id) => onSelectFolder(id)}
          highlightQuery={query}
          emptyText={query.trim() ? `未找到包含「${query.trim()}」的文件夹` : '当前工作区暂无子文件夹'}
          renderTrailing={(_item, selected) =>
            selected ? <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" /> : null
          }
        />
      </div>

      {/* Footer: Quick Inline Folder Creation */}
      <FolderPickerFooter picker={picker} selectedFolderId={selectedFolderId} />
    </div>
  );
};
