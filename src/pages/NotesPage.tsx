import React from 'react';
import { FolderRail, MoveNoteDialog } from '../features/folders/FolderTree';
import { NotesContent } from '../features/notes/components/NotesContent';
import { NotesHeader } from '../features/notes/components/NotesHeader';
import type { NotesPageProps } from '../features/notes/notesModel';
import { useNotesBrowser } from '../features/notes/useNotesBrowser';
import { cn } from '../lib/utils';

export type { NotesPageProps };

export const NotesPage: React.FC<NotesPageProps> = (props) => {
  const {
    showInlineFolderRail,
    labels,
    folders,
    rootNoteCount,
    totalNoteCount,
    trashCount,
    selectedFolderId,
    onSelectFolder,
    onChangeDisplayMode,
    onOpenNote,
    onCreateDraftInFolder,
    onDropNoteToFolder,
    onOpenSpace,
    onTogglePin,
    onToggleArchive,
    onDelete,
    readOnly = false,
  } = props;
  const browser = useNotesBrowser(props);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-transparent md:flex-row">
      {showInlineFolderRail && browser.railOpen ? (
        <FolderRail
          folders={folders}
          rootNoteCount={rootNoteCount}
          totalNoteCount={totalNoteCount}
          trashCount={trashCount}
          subView="folder"
          selectedFolderId={selectedFolderId}
          onSelectFolder={onSelectFolder}
          onSelectSubView={(sub) => {
            if (sub === 'timeline') onOpenSpace('timeline');
            else if (sub === 'trash') onOpenSpace('trash');
          }}
          onDropNoteToFolder={onDropNoteToFolder}
        />
      ) : null}

      {/* Main Notes Canvas */}
      <div className="flex-1 h-full overflow-y-auto">
        <div
          className={cn(
            'mx-auto space-y-6 px-6 py-7',
            browser.isEditorial ? 'max-w-6xl' : 'max-w-5xl'
          )}
        >
          {/* Header + Breadcrumb + View Controls */}
          <NotesHeader
            browser={browser}
            labels={labels}
            showInlineFolderRail={showInlineFolderRail}
            readOnly={readOnly}
            onSelectFolder={onSelectFolder}
            onChangeDisplayMode={onChangeDisplayMode}
            onCreateDraftInFolder={onCreateDraftInFolder}
          />

          <NotesContent
            browser={browser}
            folders={folders}
            readOnly={readOnly}
            onOpenNote={onOpenNote}
            onCreateDraftInFolder={onCreateDraftInFolder}
            onTogglePin={onTogglePin}
            onToggleArchive={onToggleArchive}
            onDelete={onDelete}
          />
        </div>
      </div>

      <MoveNoteDialog
        note={browser.movingNote}
        folders={folders}
        onClose={() => browser.setMovingNote(null)}
        onMoved={() => browser.setMovingNote(null)}
      />
    </div>
  );
};
