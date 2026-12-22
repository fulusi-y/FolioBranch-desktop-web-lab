import { useMemo } from 'react';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import { jumpToOutlineHeading, parseOutline } from './noteOutline';
import type { NoteWorkspaceProps, OutlineHeading } from './noteWorkspaceTypes';
import { useNoteAiActions } from './useNoteAiActions';
import { useNoteDocumentBridge } from './useNoteDocumentBridge';
import { useNoteDocumentModel } from './useNoteDocumentModel';
import { useNoteEditorMode } from './useNoteEditorMode';
import { useNoteExportActions } from './useNoteExportActions';
import { useNoteHeaderActions } from './useNoteHeaderActions';
import { useNoteLayout } from './useNoteLayout';
import { useNotePopover } from './useNotePopover';
import { useNoteSaveActions } from './useNoteSaveActions';
import { useNoteTitleAutoSize } from './useNoteTitleAutoSize';

export function useNoteWorkspace({
  tabKey,
  noteId,
  initialFolderId = null,
  initialOpenTimeline = false,
  externalTitle,
  active,
  zenMode,
  folders,
  readOnly = false,
  onNoteBound,
  onTitleSync,
  onSaveState,
  onCloseTab,
}: NoteWorkspaceProps) {
  const { entitlements, guardProFeature } = useAuthEntitlements();
  const { openPopover, setOpenPopover, popoverRootRef } = useNotePopover();

  const doc = useNoteDocumentBridge({
    noteId,
    initialFolderId,
    active,
    tabKey,
    externalTitle,
    onNoteBound,
    onTitleSync,
    onSaveState,
    onCloseTab,
  });

  const docType = doc.detail?.type ?? 'note';
  const editor = useNoteEditorMode({
    initialNoteId: noteId,
    boundId: doc.boundId,
    docType,
    readOnly,
  });
  const outline = useMemo(() => parseOutline(doc.content), [doc.content]);
  const layout = useNoteLayout({
    noteId,
    boundId: doc.boundId,
    active,
    zenMode,
    initialOpenTimeline,
    editorId: editor.editorId,
    splitPreview: editor.splitPreview,
    readOnly,
    loading: doc.loading,
    outlineLength: outline.length,
  });
  const { titleInputRef } = useNoteTitleAutoSize({
    active,
    title: doc.title,
    content: doc.content,
    loading: doc.loading,
  });

  const save = useNoteSaveActions({
    doc,
    initialNoteId: noteId,
    active,
    readOnly,
    tabKey,
    onCloseTab,
    guardProFeature,
    setOpenPopover,
  });
  const headerActions = useNoteHeaderActions({ doc, openPopover, setOpenPopover });
  const exportActions = useNoteExportActions({ doc, setOpenPopover });
  const ai = useNoteAiActions({ doc, setOpenPopover });

  const focusSheetTitle = () => {
    if (titleInputRef.current) {
      titleInputRef.current.focus();
      return;
    }
    // The note is titled by its leading H1; bring that heading back into view.
    layout.editorCanvasRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const insertSnippet = (snippet: string) => {
    const next = doc.content ? `${doc.content.replace(/\s+$/, '')}\n\n${snippet}` : snippet;
    doc.setContentValue(next);
    window.setTimeout(() => editor.textareaRef.current?.focus(), 20);
  };

  const jumpToHeading = (heading: OutlineHeading) => {
    jumpToOutlineHeading({
      heading,
      editorId: editor.editorId,
      content: doc.content,
      textarea: editor.textareaRef.current,
      canvas: layout.editorCanvasRef.current,
    });
  };

  const {
    colorDef,
    paperCard,
    currentFolderTrail,
    activeBranch,
    charCount,
    lineCount,
    readMins,
    displayTitle,
    showSheetTitle,
  } = useNoteDocumentModel(doc, folders);
  const isWideCanvas = editor.activeEditorDef.id === 'source' && editor.splitPreview;

  return {
    entitlements,
    guardProFeature,
    openPopover,
    setOpenPopover,
    popoverRootRef,
    doc,
    editor,
    outline,
    layout,
    titleInputRef,
    save,
    headerActions,
    exportActions,
    ai,
    focusSheetTitle,
    insertSnippet,
    jumpToHeading,
    colorDef,
    paperCard,
    currentFolderTrail,
    activeBranch,
    charCount,
    lineCount,
    readMins,
    displayTitle,
    showSheetTitle,
    isWideCanvas,
  };
}

export type NoteWorkspaceState = ReturnType<typeof useNoteWorkspace>;
