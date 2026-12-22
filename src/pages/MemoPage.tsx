import React from 'react';
import { MemoCaptureSection } from '../features/memos/MemoCaptureSection';
import { MemoFilterBar } from '../features/memos/MemoFilterBar';
import type { MemoPageProps } from '../features/memos/memoPageModel';
import { MemoWall } from '../features/memos/MemoWall';
import { useMemoPage } from '../features/memos/useMemoPage';
import { cn } from '../lib/utils';

export type { MemoPageProps };

export const MemoPage: React.FC<MemoPageProps> = (props) => {
  const {
    labels,
    onPromotedNote,
    onOpenMemo,
    onTogglePin,
    onToggleArchive,
    onPromote,
    onDelete,
    onToggleChecklist,
    readOnly = false,
  } = props;
  const memoPage = useMemoPage(props);
  const { isEditorial, filtered, folioColumns, showArchived, hasFilters } = memoPage;

  return (
    <div className="h-full overflow-y-auto bg-transparent">
      <div className={cn('mx-auto space-y-6 px-6 py-7', isEditorial ? 'max-w-6xl' : 'max-w-5xl')}>
        {/* Top Capture Composer */}
        <MemoCaptureSection
          readOnly={readOnly}
          labels={labels}
          onPromotedNote={onPromotedNote}
        />

        {/* Filter Bar */}
        <MemoFilterBar picker={memoPage} labels={labels} />

        {/* Organic Masonry Memo Wall (Paper) / Editorial Stream (Folio) */}
        <MemoWall
          filtered={filtered}
          folioColumns={folioColumns}
          isEditorial={isEditorial}
          showArchived={showArchived}
          hasFilters={hasFilters}
          onOpenMemo={onOpenMemo}
          onTogglePin={onTogglePin}
          onToggleArchive={onToggleArchive}
          onPromote={onPromote}
          onDelete={onDelete}
          onToggleChecklist={onToggleChecklist}
        />
      </div>
    </div>
  );
};
