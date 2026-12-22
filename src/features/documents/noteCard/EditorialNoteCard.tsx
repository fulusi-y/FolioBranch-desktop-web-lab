import React from 'react';
import { Pin } from 'lucide-react';
import {
  MarkdownView,
  toggleMarkdownTaskAtIndex,
} from '../../../components/ui/MarkdownView';
import {
  labelColorClass,
  mdPreview,
  timeAgo,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { NoteCardActions } from './NoteCardActions';
import type { NoteCardVariantProps } from './noteCardTypes';

export const EditorialNoteCard: React.FC<NoteCardVariantProps> = ({
  note,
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
  return (
<article
  data-variant="editorial"
  draggable={!isMemo}
  onDragStart={(e) => {
    if (!isMemo) {
      e.dataTransfer.setData('application/x-gitkeep-note-id', note.id);
      e.dataTransfer.effectAllowed = 'move';
    }
  }}
  onClick={() => onOpen(note)}
  onContextMenu={handleContextMenu}
  className="memo-editorial group relative cursor-pointer border-b border-[var(--color-border-subtle)] py-5 transition-colors hover:bg-[var(--color-surface-subtle)]/30"
>
  <div className="flex items-start justify-between gap-5">
    <div className="min-w-0 flex-1">
      {note.pinned ? (
        <div className="mb-1.5 flex items-center gap-1 font-mono text-2xs uppercase tracking-[0.14em] text-[var(--color-highlight-strong)]">
          <Pin className="h-2.5 w-2.5" />
          <span>置顶</span>
        </div>
      ) : null}

      {!isMemo ? (
        <h3 className="font-serif-editorial text-[19px] font-medium leading-snug text-[var(--color-text)]">
          {note.displayTitle}
        </h3>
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
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
          {mdPreview(note.content, 190) || '空白笔记，点击进入工作区书写…'}
        </p>
      )}
    </div>

    <time
      className="shrink-0 pt-1 font-mono text-2xs tabular-nums text-[var(--color-text-faint)]"
      title={note.updatedAt}
    >
      {timeAgo(note.updatedAt)}
    </time>
  </div>

  <div className="mt-3 flex items-center justify-between gap-3">
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-2xs">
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
      {showTypeLabel ? (
        <span className="text-[var(--color-text-faint)]">{isMemo ? '小记' : '笔记'}</span>
      ) : null}
      {note.headHash ? (
        <span className="font-mono text-2xs text-[var(--color-text-faint)]">{note.headHash}</span>
      ) : null}
      {note.archived ? <span className="text-[var(--color-text-faint)]">已归档</span> : null}
      {note.isDirty ? <span className="text-[var(--color-highlight)]">未存档</span> : null}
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
</article>
  );
};
