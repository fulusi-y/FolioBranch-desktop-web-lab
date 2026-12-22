import React from 'react';
import { NoteCard } from '../documents/NoteCard';
import { dispatchOpenSettings } from '../../hooks/usePrefs';
import type { NoteListItemDTO } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';

interface MemoWallProps {
  filtered: NoteListItemDTO[];
  folioColumns: [NoteListItemDTO[], NoteListItemDTO[]];
  isEditorial: boolean;
  showArchived: boolean;
  hasFilters: boolean;
  onOpenMemo: (note: NoteListItemDTO) => void;
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onPromote: (note: NoteListItemDTO) => void;
  onDelete: (note: NoteListItemDTO) => void;
  onToggleChecklist: (note: NoteListItemDTO, nextContent: string) => void;
}

export const MemoWall: React.FC<MemoWallProps> = ({
  filtered,
  folioColumns,
  isEditorial,
  showArchived,
  hasFilters,
  onOpenMemo,
  onTogglePin,
  onToggleArchive,
  onPromote,
  onDelete,
  onToggleChecklist,
}) => {
  const renderMemo = (memo: NoteListItemDTO) => (
    <div key={memo.id} className="break-inside-avoid">
      <NoteCard
        note={memo}
        variant={isEditorial ? 'editorial' : 'card'}
        onOpen={onOpenMemo}
        onTogglePin={onTogglePin}
        onToggleArchive={onToggleArchive}
        onPromote={onPromote}
        onDelete={onDelete}
        onInlineChecklistToggle={onToggleChecklist}
      />
    </div>
  );

  if (filtered.length > 0) {
    if (isEditorial) {
      return (
        <div className="grid md:grid-cols-2 md:gap-x-10">
          {folioColumns.map((column, index) => (
            <div key={index}>{column.map(renderMemo)}</div>
          ))}
        </div>
      );
    }
    if (filtered.length === 1) {
      return <div className="max-w-2xl">{filtered.map(renderMemo)}</div>;
    }
    if (filtered.length === 2) {
      return (
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          {filtered.map(renderMemo)}
        </div>
      );
    }
    return (
      <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
        {filtered.map(renderMemo)}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'px-6 py-14 text-center space-y-2',
        isEditorial
          ? 'border-t border-[var(--color-border)]'
          : 'rounded-xl border border-dashed border-[color-mix(in_srgb,var(--color-border)_85%,transparent)]'
      )}
    >
      <p className="text-sm text-[var(--color-text-muted)]">
        {showArchived
          ? '暂无已归档的小记'
          : hasFilters
            ? '没有符合筛选条件的小记'
            : '还没有小记，在上方输入第一条灵感吧'}
      </p>
      {!showArchived && !hasFilters ? (
        <button
          type="button"
          onClick={() => dispatchOpenSettings('extensions')}
          className="text-xs font-medium text-[var(--color-accent-text)] hover:underline"
        >
          或安装浏览器悬浮速记扩展，划词一键收集网页摘录 →
        </button>
      ) : null}
    </div>
  );
};
