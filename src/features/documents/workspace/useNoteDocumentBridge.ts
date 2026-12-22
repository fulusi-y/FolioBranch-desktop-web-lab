import { useCallback, useEffect, useRef } from 'react';
import type { DocumentSaveState } from '../../../hooks/useMarkdownDocument';
import { useMarkdownDocument } from '../../../hooks/useMarkdownDocument';
import { registerDocumentFlush } from '../../../lib/documentFlush';
import type { NoteDetailDTO } from '../../../lib/gitkeep';

interface UseNoteDocumentBridgeOptions {
  noteId: string | null;
  initialFolderId: string | null;
  active: boolean;
  tabKey: string;
  externalTitle?: string;
  onNoteBound: (tabKey: string, created: NoteDetailDTO) => void;
  onTitleSync: (tabKey: string, displayTitle: string, isDirty: boolean) => void;
  onSaveState?: (tabKey: string, state: DocumentSaveState, error: string | null) => void;
  onCloseTab: (tabKey: string) => void;
}

export function useNoteDocumentBridge({
  noteId,
  initialFolderId,
  active,
  tabKey,
  externalTitle,
  onNoteBound,
  onTitleSync,
  onSaveState,
  onCloseTab,
}: UseNoteDocumentBridgeOptions) {
  const doc = useMarkdownDocument({
    noteId,
    defaultType: 'note',
    initialFolderId,
    active,
    enableLazyDraft: true,
    enableLifecycleCommits: false,
    autoExtractTitle: true,
    onCreated: useCallback(
      (created: NoteDetailDTO) => {
        onNoteBound(tabKey, created);
      },
      [onNoteBound, tabKey]
    ),
    onLoadError: useCallback(() => {
      onCloseTab(tabKey);
    }, [onCloseTab, tabKey]),
  });

  // Sync double-click tab rename from top chrome
  const lastExtTitleRef = useRef<string | undefined>(externalTitle);
  useEffect(() => {
    if (externalTitle !== undefined && externalTitle !== lastExtTitleRef.current) {
      lastExtTitleRef.current = externalTitle;
      doc.applyExternalTitle(externalTitle);
    }
  }, [externalTitle, doc]);

  // Keep top tab strip label & dirty dot in sync
  useEffect(() => {
    onTitleSync(tabKey, doc.displayTitle, doc.isDirty);
  }, [tabKey, doc.displayTitle, doc.isDirty, onTitleSync]);

  useEffect(() => {
    onSaveState?.(tabKey, doc.saveState, doc.saveError);
  }, [tabKey, doc.saveState, doc.saveError, onSaveState]);

  // Workspace/shell switches must flush pending worktree edits before the
  // active database changes.
  useEffect(
    () => registerDocumentFlush(tabKey, doc.flushWorktree),
    [tabKey, doc.flushWorktree]
  );

  return doc;
}
