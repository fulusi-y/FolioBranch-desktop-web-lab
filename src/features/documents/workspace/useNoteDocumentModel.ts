import { useMemo } from 'react';
import { folderPath, noteColorOf, noteDisplayTitle, type FolderDTO } from '../../../lib/gitkeep';
import { computeLeadingH1 } from './noteOutline';
import type { NoteDocumentState } from './noteWorkspaceTypes';

export function useNoteDocumentModel(doc: NoteDocumentState, folders: FolderDTO[]) {
  const colorDef = noteColorOf(doc.color);
  // The writing surface stays paper-neutral; the note color lives on the
  // sheet's left edge and only reveals on hover / focus.
  const paperCard = noteColorOf('default').card;
  const currentFolderTrail = useMemo(
    () => (doc.folderId ? folderPath(folders, doc.folderId) : []),
    [folders, doc.folderId]
  );
  const activeBranch = doc.detail?.branches.find((b) => b.id === doc.detail?.activeBranchId);
  const charCount = doc.content.replace(/\s+/g, '').length;
  const lineCount = doc.content ? doc.content.split('\n').length : 0;
  const readMins = Math.max(1, Math.ceil(charCount / 320));
  const autoTitle = useMemo(() => noteDisplayTitle('', doc.content), [doc.content]);
  const leadingH1 = useMemo(() => computeLeadingH1(doc.content), [doc.content]);
  const displayTitle = doc.title.trim() || (doc.content.trim() ? autoTitle : '无标题笔记');
  // A leading H1 is already the page title; only notes without one get the
  // separate navigation title field on the sheet. This avoids a duplicated
  // title when the note title was auto-extracted from the first heading.
  const showSheetTitle = leadingH1 === null;

  return {
    colorDef,
    paperCard,
    currentFolderTrail,
    activeBranch,
    charCount,
    lineCount,
    readMins,
    displayTitle,
    showSheetTitle,
  };
}
