import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { labelColorClass, type LabelDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { TaxonomyNode } from '../labelsTypes';
import type { LabelCrudState } from '../useLabelCrud';
import { ManageLabelRow } from './ManageLabelRow';

interface ManageTreeNodeProps {
  node: TaxonomyNode;
  depth: number;
  labels: LabelDTO[];
  maxLabelCount: number;
  crud: LabelCrudState;
}

export const ManageTreeNode: React.FC<ManageTreeNodeProps> = ({
  node,
  depth,
  labels,
  maxLabelCount,
  crud,
}) => {
  const { collapsedGroups, setCollapsedGroups } = crud;
  const hasChildren = node.children.length > 0;
  if (!hasChildren && node.label) {
    return (
      <ManageLabelRow
        label={node.label}
        displayName={node.segment}
        depth={depth}
        labels={labels}
        maxLabelCount={maxLabelCount}
        crud={crud}
      />
    );
  }

  const collapsed = Boolean(collapsedGroups[node.fullPath]);
  return (
    <React.Fragment key={node.fullPath}>
      <div className="grid grid-cols-12 items-center gap-3 bg-[var(--color-bg)]/60 px-4 py-2 text-xs">
        <div
          style={{ paddingLeft: `${depth * 20}px` }}
          className="col-span-5 sm:col-span-4 flex min-w-0 items-center gap-1"
        >
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-label={collapsed ? `展开分组 ${node.fullPath}` : `收起分组 ${node.fullPath}`}
            onClick={() =>
              setCollapsedGroups((prev) => ({ ...prev, [node.fullPath]: !prev[node.fullPath] }))
            }
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[var(--color-text-faint)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] dark:hover:bg-[var(--color-surface)]/10"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          <span className="flex min-w-0 items-center gap-1 font-medium text-[var(--color-text)]">
            <span className={cn('text-xs font-semibold', labelColorClass(node.fullPath))}>#</span>
            <span className="truncate">{node.segment}</span>
            <span className="text-2xs font-normal text-[var(--color-text-faint)]">/*</span>
          </span>
        </div>
        <div className="col-span-2 sm:col-span-1 text-right font-medium text-[var(--color-text-muted)] tabular-nums">
          {node.totalCount}
        </div>
        <div className="hidden sm:block sm:col-span-1 text-right text-xs text-[color-mix(in_srgb,var(--color-accent-strong)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)] tabular-nums">
          {node.docCount}
        </div>
        <div className="hidden sm:block sm:col-span-1 text-right text-xs text-[color-mix(in_srgb,var(--color-highlight-strong)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-highlight)_80%,transparent)] tabular-nums">
          {node.memoCount}
        </div>
        <div className="hidden md:block md:col-span-1 text-right text-xs text-[var(--color-text-faint)] tabular-nums">
          {node.archivedCount || '—'}
        </div>
        <div className="hidden lg:block lg:col-span-2 text-2xs text-[var(--color-text-faint)] tabular-nums">
          {node.descendantLabelIds.length} 个子标签
        </div>
      </div>
      {!collapsed ? (
        <>
          {node.label ? (
            <ManageLabelRow
              label={node.label}
              displayName={`${node.segment}（本级）`}
              depth={depth + 1}
              labels={labels}
              maxLabelCount={maxLabelCount}
              crud={crud}
            />
          ) : null}
          {node.children.map((child) => (
            <ManageTreeNode
              key={child.fullPath}
              node={child}
              depth={depth + 1}
              labels={labels}
              maxLabelCount={maxLabelCount}
              crud={crud}
            />
          ))}
        </>
      ) : null}
    </React.Fragment>
  );
};
