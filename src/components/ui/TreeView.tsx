import React from 'react';
import { ChevronRight, Folder, FolderOpen } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface TreeItemData {
  id: string;
  label: string;
  badge?: React.ReactNode;
  children?: TreeItemData[];
}

interface TreeViewProps {
  items: TreeItemData[];
  selectedId: string | null;
  expandedIds: Record<string, boolean>;
  onToggleExpand: (id: string) => void;
  onSelect: (id: string) => void;
  renderTrailing?: (item: TreeItemData, selected: boolean) => React.ReactNode;
  highlightQuery?: string;
  emptyText?: string;
  className?: string;
}

function renderHighlighted(text: string, query?: string): React.ReactNode {
  const q = (query || '').trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)] px-0.5 text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_20%,transparent)] text-[var(--color-accent)]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

interface TreeBranchProps {
  item: TreeItemData;
  depth: number;
  selectedId: string | null;
  expandedIds: Record<string, boolean>;
  onToggleExpand: (id: string) => void;
  onSelect: (id: string) => void;
  renderTrailing?: (item: TreeItemData, selected: boolean) => React.ReactNode;
  highlightQuery?: string;
}

const TreeBranch: React.FC<TreeBranchProps> = ({
  item,
  depth,
  selectedId,
  expandedIds,
  onToggleExpand,
  onSelect,
  renderTrailing,
  highlightQuery,
}) => {
  const children = item.children ?? [];
  const hasChildren = children.length > 0;
  const isExpanded = Boolean(expandedIds[item.id]);
  const isSelected = selectedId === item.id;

  return (
    <div role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined} aria-selected={isSelected}>
      <div
        data-tree-item-id={item.id}
        onClick={() => onSelect(item.id)}
        className={cn(
          'group flex h-8 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 text-[12.5px] transition-colors select-none',
          isSelected
            ? 'bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)] text-[var(--color-accent)] font-medium'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              if (hasChildren) onToggleExpand(item.id);
            }}
            aria-label={isExpanded ? `折叠 ${item.label}` : `展开 ${item.label}`}
            className={cn(
              'flex h-4 w-4 shrink-0 items-center justify-center rounded text-[var(--color-text-faint)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface)]/10 dark:hover:text-[var(--color-text)]',
              !hasChildren && 'invisible pointer-events-none'
            )}
          >
            <ChevronRight
              className={cn('h-3 w-3 transition-transform duration-150', isExpanded && 'rotate-90')}
            />
          </button>

          {isSelected || (hasChildren && isExpanded) ? (
            <FolderOpen
              className={cn(
                'h-3.5 w-3.5 shrink-0',
                isSelected ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]'
              )}
            />
          ) : (
            <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
          )}

          <span className="truncate">{renderHighlighted(item.label, highlightQuery)}</span>
        </span>

        <span className="flex shrink-0 items-center gap-1.5">
          {item.badge}
          {renderTrailing ? renderTrailing(item, isSelected) : null}
        </span>
      </div>

      {/* shadcn-style vertical guide rail for nested subtree */}
      {hasChildren && isExpanded ? (
        <div
          role="group"
          className="ml-[15px] mt-0.5 space-y-0.5 border-l border-[var(--color-border)] pl-2 border-[var(--color-border)]"
        >
          {children.map((child) => (
            <TreeBranch
              key={child.id}
              item={child}
              depth={depth + 1}
              selectedId={selectedId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
              renderTrailing={renderTrailing}
              highlightQuery={highlightQuery}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Composable shadcn/ui-style TreeView primitive with accessible ARIA roles,
 * crisp vertical indent guide rails, animated disclosure chevrons, and match highlighting.
 */
export const TreeView: React.FC<TreeViewProps> = ({
  items,
  selectedId,
  expandedIds,
  onToggleExpand,
  onSelect,
  renderTrailing,
  highlightQuery,
  emptyText = '暂无目录',
  className,
}) => {
  if (items.length === 0) {
    return <div className="py-8 text-center text-xs text-[var(--color-text-faint)]">{emptyText}</div>;
  }

  return (
    <div role="tree" className={cn('space-y-0.5', className)}>
      {items.map((item) => (
        <TreeBranch
          key={item.id}
          item={item}
          depth={0}
          selectedId={selectedId}
          expandedIds={expandedIds}
          onToggleExpand={onToggleExpand}
          onSelect={onSelect}
          renderTrailing={renderTrailing}
          highlightQuery={highlightQuery}
        />
      ))}
    </div>
  );
};
