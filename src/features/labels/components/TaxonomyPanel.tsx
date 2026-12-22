import React from 'react';
import { FolderTree, Plus, Search, X } from 'lucide-react';
import type { LabelDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { LabelCrudState } from '../useLabelCrud';
import { ManageLabelRow } from './ManageLabelRow';
import { ManageTreeNode } from './ManageTreeNode';

interface TaxonomyPanelProps {
  crud: LabelCrudState;
  labels: LabelDTO[];
}

export const TaxonomyPanel: React.FC<TaxonomyPanelProps> = ({ crud, labels }) => {
  const {
    handleCreateLabelForm,
    newTagName,
    setNewTagName,
    creatingTag,
    tagSearch,
    setTagSearch,
    labelSort,
    setLabelSort,
    hasNestedTags,
    taxonomyView,
    setTaxonomyView,
    taxonomyTree,
    manageFilteredLabels,
    maxLabelCount,
  } = crud;

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5">
      <div className="mx-auto max-w-5xl space-y-4">
        {/* Create + Search + Sort/Tree Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <form
            onSubmit={handleCreateLabelForm}
            className="flex min-w-[240px] flex-1 max-w-md items-center gap-2"
          >
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 focus-within:border-[color-mix(in_srgb,var(--color-info)_60%,transparent)]">
              <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="新建标签（可用 / 创建层级，如 工程/后端）"
                className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!newTagName.trim() || creatingTag}
              className="h-8 shrink-0 rounded-lg bg-[var(--color-info)] px-3 text-xs font-medium text-[var(--color-inverse-text)] transition-colors hover:bg-[var(--color-info)] disabled:opacity-45"
            >
              新建标签
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-8 w-44 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
              <input
                type="text"
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
                placeholder="搜索标签…"
                aria-label="搜索标签"
                className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
              />
              {tagSearch ? (
                <button
                  type="button"
                  onClick={() => setTagSearch('')}
                  aria-label="清空标签搜索"
                  className="text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setLabelSort(labelSort === 'count' ? 'name' : 'count')}
              className="h-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
            >
              排序：{labelSort === 'count' ? '按频次' : '按名称'}
            </button>

            {hasNestedTags ? (
              <button
                type="button"
                onClick={() => setTaxonomyView((v) => (v === 'tree' ? 'flat' : 'tree'))}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs transition-colors',
                  taxonomyView === 'tree'
                    ? 'border-[color-mix(in_srgb,var(--color-info)_40%,transparent)] bg-[color-mix(in_srgb,var(--color-info)_10%,transparent)] font-medium text-[var(--color-info)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                )}
              >
                <FolderTree className="h-3.5 w-3.5" />
                <span>{taxonomyView === 'tree' ? '层级树' : '平铺'}</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Structured Full-Width Taxonomy Table */}
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="grid grid-cols-12 items-center gap-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]/80 bg-[var(--color-bg)] px-4 py-2 text-2xs font-medium text-[var(--color-text-faint)]">
            <div className="col-span-5 sm:col-span-4">标签名称</div>
            <div className="col-span-2 sm:col-span-1 text-right">总计</div>
            <div className="hidden sm:block sm:col-span-1 text-right">笔记</div>
            <div className="hidden sm:block sm:col-span-1 text-right">小记</div>
            <div className="hidden md:block md:col-span-1 text-right">已归档</div>
            <div className="hidden lg:block lg:col-span-2">分布占比</div>
            <div className="col-span-5 sm:col-span-4 md:col-span-4 lg:col-span-2 text-right">操作</div>
          </div>

          {manageFilteredLabels.length === 0 ? (
            <div className="px-6 py-12 text-center text-xs text-[var(--color-text-faint)]">
              {labels.length === 0
                ? '尚未创建标签，在上方输入名称即可新建。'
                : '没有匹配的标签。'}
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-border-subtle)]">
              {taxonomyView === 'tree' && hasNestedTags
                ? taxonomyTree.map((node) => (
                    <ManageTreeNode
                      key={node.fullPath}
                      node={node}
                      depth={0}
                      labels={labels}
                      maxLabelCount={maxLabelCount}
                      crud={crud}
                    />
                  ))
                : manageFilteredLabels.map((lb) => (
                    <ManageLabelRow
                      key={lb.id}
                      label={lb}
                      displayName={lb.name}
                      depth={0}
                      labels={labels}
                      maxLabelCount={maxLabelCount}
                      crud={crud}
                    />
                  ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
