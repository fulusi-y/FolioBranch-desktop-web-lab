import React from 'react';
import { Timeline } from '../../../history/Timeline';
import type { NoteDocumentState } from '../noteWorkspaceTypes';
import type { NoteLayoutState } from '../useNoteLayout';

interface NoteTimelineDrawerProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  rightDrawer: NoteLayoutState['rightDrawer'];
  isWideViewport: boolean;
  zenMode: boolean;
  setRightDrawer: NoteLayoutState['setRightDrawer'];
}

export const NoteTimelineDrawer: React.FC<NoteTimelineDrawerProps> = ({
  doc,
  readOnly,
  rightDrawer,
  isWideViewport,
  zenMode,
  setRightDrawer,
}) => {
  const timelinePanel =
    rightDrawer === 'timeline' && doc.detail ? (
      <Timeline
        detail={doc.detail}
        currentTitle={doc.title}
        currentContent={doc.content}
        readOnly={readOnly}
        onDetailUpdated={(next, syncEditor) => {
          if (syncEditor) {
            doc.syncFromDetail(next);
          } else {
            doc.syncFromDetail({
              ...next,
              title: doc.title,
              content: doc.content,
            });
          }
        }}
        onClose={() => setRightDrawer('none')}
      />
    ) : null;

  if (!timelinePanel) return null;

  if (zenMode) {
    return (
      <>
        <div
          aria-hidden="true"
          onClick={() => setRightDrawer('none')}
          className="fixed inset-0 z-40 bg-[var(--color-overlay)] backdrop-blur-[1px]"
        />
        <div className="fixed inset-y-0 right-0 z-50 w-[min(360px,92vw)] shadow-2xl">
          {timelinePanel}
        </div>
      </>
    );
  }

  if (isWideViewport) return <>{timelinePanel}</>;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setRightDrawer('none')}
        className="absolute inset-x-0 top-11 bottom-0 z-30 bg-[var(--color-overlay)] backdrop-blur-[1px]"
      />
      <div className="absolute top-11 right-0 bottom-0 z-40 w-[min(360px,90vw)] shadow-2xl">
        {timelinePanel}
      </div>
    </>
  );
};
