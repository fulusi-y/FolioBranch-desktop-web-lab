import React from 'react';
import { GitBranch, Pin } from 'lucide-react';
import {
  MarkdownView,
  toggleMarkdownTaskAtIndex,
} from '../../../components/ui/MarkdownView';
import {
  labelColorClass,
  mdPreview,
  noteColorOf,
  timeAgo,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { NoteCardActions } from './NoteCardActions';
import type { NoteCardVariantProps } from './noteCardTypes';

export const StandardNoteCard: React.FC<NoteCardVariantProps> = ({
  note,
  folderName,
  showTypeLabel = false,
  onOpen,
  onLabelClick,
  onTogglePin,
  onToggleArchive,
  onMove,
  onPromote,
  onDelete,
  onInlineChecklistToggle,
  onContextMenu: handleContextMenu,
}) => {
  const isMemo = note.type === 'memo';
  const colorDef = noteColorOf(note.color);
  return (
<article
  data-variant="card"
  draggable={!isMemo}
  onDragStart={(e) => {
    if (!isMemo) {
      e.dataTransfer.setData('application/x-gitkeep-note-id', note.id);
      e.dataTransfer.effectAllowed = 'move';
    }
  }}
  onClick={() => onOpen(note)}
  onContextMenu={handleContextMenu}
  className={cn(
    'group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 shadow-[var(--elevation-card)] transition-colors duration-150 hover:border-[var(--color-border-strong)] dark:hover:border-[var(--color-border-strong)]',
    colorDef.card
  )}
>
  <div>
    {!isMemo ? (
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-semibold leading-snug text-[var(--color-text)] line-clamp-2">
          {note.displayTitle}
        </h3>
        {note.pinned ? <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" /> : null}
      </div>
    ) : note.pinned ? (
      <div className="mb-2 flex items-center text-2xs font-medium text-[var(--color-text-muted)]">
        <Pin className="mr-1 h-3 w-3 text-[var(--color-accent)]" />
        <span>置顶</span>
      </div>
    ) : null}

    {isMemo ? (
      note.content.trim() ? (
        <div className="max-h-[240px] overflow-hidden">
          <MarkdownView
            content={note.content}
            compact
            onToggleCheckbox={
              onInlineChecklistToggle
                ? (taskIdx, nextChecked) => {
                    const updated = toggleMarkdownTaskAtIndex(note.content, taskIdx, nextChecked);
                    onInlineChecklistToggle(note, updated);
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div className="text-sm text-[var(--color-text-faint)]">（空小记）</div>
      )
    ) : (
      <p className="text-xs leading-relaxed text-[var(--color-text-muted)] line-clamp-4">
        {mdPreview(note.content, 150) || '空白笔记，点击进入工作区书写…'}
      </p>
    )}
  </div>

  {/* Unboxed Clean Metadata + Hover Action Bar */}
  <div className={cn('mt-4 flex flex-col gap-2 border-t pt-2.5', colorDef.popoverDivider)}>
    {note.labels.length > 0 ? (
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-2xs">
        {note.labels.map((lb) =>
          onLabelClick ? (
            <button
              key={lb.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLabelClick(lb.id);
              }}
              className={cn(
                'font-medium transition-opacity hover:opacity-70 hover:underline',
                labelColorClass(lb.name)
              )}
            >
              #{lb.name}
            </button>
          ) : (
            <span key={lb.id} className={cn('font-medium', labelColorClass(lb.name))}>
              #{lb.name}
            </span>
          )
        )}
      </div>
    ) : null}

    <div className="flex items-center justify-between gap-2 text-2xs text-[var(--color-text-faint)]">
      <div className="flex min-w-0 items-center gap-1.5 truncate tabular-nums">
        {showTypeLabel ? (
          <>
            <span
              className={cn(
                'font-medium',
                isMemo
                  ? 'text-[var(--color-highlight-strong)]'
                  : 'text-[var(--color-accent-strong)]'
              )}
            >
              {isMemo ? '小记' : '笔记'}
            </span>
            <span aria-hidden="true">·</span>
          </>
        ) : null}
        {note.headHash ? <span className="font-mono">{note.headHash}</span> : null}
        {note.headHash ? <span aria-hidden="true">·</span> : null}
        <span>{timeAgo(note.updatedAt)}</span>
        {!isMemo && folderName ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="truncate">{folderName}</span>
          </>
        ) : null}
        {note.archived ? (
          <>
            <span aria-hidden="true">·</span>
            <span>已归档</span>
          </>
        ) : null}
        {!isMemo && note.branchCount > 1 ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 font-mono">
              <GitBranch className="h-3 w-3" />
              {note.branchCount}
            </span>
          </>
        ) : null}
        {note.isDirty ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--color-highlight)]">未存档</span>
          </>
        ) : null}
      </div>

      <NoteCardActions
      note={note}
      onTogglePin={onTogglePin}
      onPromote={onPromote}
      onMove={onMove}
      onToggleArchive={onToggleArchive}
      onDelete={onDelete}
    />
    </div>
  </div>
</article>
  );
};
