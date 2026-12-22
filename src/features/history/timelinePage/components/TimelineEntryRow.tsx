import React from 'react';
import { ChevronDown, FileText, StickyNote } from 'lucide-react';
import {
  formatDateTime,
  stripCommitPrefix,
  type TimelineEntryDTO,
} from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import {
  actionToneClass,
  eventIcon,
  resolveActionCategory,
  resolveActionLabel,
} from '../timelinePageModel';
import { TimelineEntryMetadata } from './TimelineEntryMetadata';
import { TimelineEntryPreviewDrawer } from './TimelineEntryPreviewDrawer';

interface TimelineEntryRowProps {
  item: TimelineEntryDTO;
  isExpanded: boolean;
  isEditorial: boolean;
  onToggleExpand: () => void;
  onInspect: () => void;
  onOpenTarget: () => void;
}

export const TimelineEntryRow: React.FC<TimelineEntryRowProps> = ({
  item,
  isExpanded,
  isEditorial,
  onToggleExpand,
  onInspect,
  onOpenTarget,
}) => {
  const isCommit = item.entryType === 'commit';
  const actionCat = resolveActionCategory(item);
  const actionLbl = resolveActionLabel(item);
  const toneCls = actionToneClass(actionCat, actionLbl);
  const canJumpToDoc =
    (isCommit && Boolean(item.noteId) && !item.noteDeleted) ||
    (!isCommit && Boolean(item.noteId) && Boolean(item.noteExists));
  const EventIcon = eventIcon(item.kind);
  const cleanedMsg = isCommit ? stripCommitPrefix(item.message) : item.message;

  return (
    <div className="transition-colors hover:bg-[var(--color-bg)]/80 dark:hover:bg-[var(--color-surface-raised)]/70">
      <div
        onClick={() => {
          if (isCommit) onInspect();
        }}
        className={cn(
          'flex items-start justify-between text-sm',
          isEditorial ? 'gap-5 px-0 py-4' : 'gap-4 px-4 py-3',
          isCommit && 'cursor-pointer'
        )}
      >
        {/* Left Column: Semantic Action + Target Icon + Title + Metadata + Message */}
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {/* Semantic Action Column */}
          <span
            className={cn(
              'mt-0.5 w-9 shrink-0 text-2xs font-semibold tracking-tight whitespace-nowrap',
              toneCls
            )}
          >
            {actionLbl}
          </span>

          {/* Target Type Icon */}
          <span className="mt-0.5 shrink-0">
            {isCommit ? (
              item.noteType === 'memo' ? (
                <StickyNote className="h-4 w-4 text-[var(--color-highlight)]" />
              ) : (
                <FileText className="h-4 w-4 text-[var(--color-accent)]" />
              )
            ) : (
              <EventIcon className="h-4 w-4 text-[var(--color-text-muted)]" />
            )}
          </span>

          {/* Primary Content */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {isCommit ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInspect();
                  }}
                  title="点击查看本次提交的 Diff 变更对比与版本快照"
                  className="text-left text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-accent-strong)] dark:hover:text-[var(--color-accent)] hover:underline underline-offset-2 truncate max-w-full"
                >
                  {item.noteTitle}
                </button>
              ) : (
                <span className="text-sm font-medium text-[var(--color-text)] truncate max-w-full">
                  {item.message}
                </span>
              )}

              {/* Unboxed Quiet Metadata Trail */}
              <TimelineEntryMetadata item={item} isCommit={isCommit} />
            </div>

            {/* Commit Summary Line */}
            {isCommit ? (
              <p className="mt-1 text-xs text-[var(--color-text-muted)] truncate">
                {cleanedMsg || '更新内容'}
              </p>
            ) : null}
          </div>
        </div>

        {/* Right Column: Diff Stats + Hash + Timestamp + Expand Preview */}
        <div className="flex shrink-0 items-start gap-2.5">
          <div className="text-right font-mono text-xs text-[var(--color-text-faint)] tabular-nums">
            <div className="flex items-center justify-end gap-2">
              {isCommit ? (
                <span className="text-2xs">
                  <span className="text-[var(--color-accent)]">
                    +{item.addedLines ?? 0}
                  </span>{' '}
                  <span className="text-[var(--color-danger)]">
                    -{item.removedLines ?? 0}
                  </span>
                </span>
              ) : null}
              <span className="text-2xs">{item.hash}</span>
            </div>
            <div className="mt-0.5 font-sans text-2xs">
              {formatDateTime(item.createdAt).slice(11)}
            </div>
          </div>

          {isCommit && item.contentPreview ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand();
              }}
              title={isExpanded ? '收起摘要' : '展开摘要'}
              aria-label={isExpanded ? '收起摘要' : '展开摘要'}
              className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] transition-colors"
            >
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  isExpanded && 'rotate-180'
                )}
              />
            </button>
          ) : (
            <span className="w-7 shrink-0" aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Expandable Content Preview Drawer */}
      {isExpanded && item.contentPreview ? (
        <TimelineEntryPreviewDrawer
          item={item}
          canJumpToDoc={canJumpToDoc}
          onInspect={onInspect}
          onOpenTarget={onOpenTarget}
        />
      ) : null}
    </div>
  );
};
