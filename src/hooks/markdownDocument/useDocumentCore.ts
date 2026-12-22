import { useCallback, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  DOC_KINDS,
  noteDisplayTitle,
  type NoteDetailDTO,
  type NoteType,
} from '../../lib/gitkeep';
import type {
  DocumentEngineSnapshot,
  DocumentSaveState,
  UseMarkdownDocumentOptions,
} from './types';
import type { DocumentCoreEngine } from './documentCoreTypes';

export type { DocumentCoreEngine } from './documentCoreTypes';

export function useDocumentCore(options: UseMarkdownDocumentOptions): DocumentCoreEngine {
  const {
    noteId,
    defaultType = 'note',
    initialFolderId = null,
    active = true,
    enableLazyDraft = false,
    enableLifecycleCommits = false,
    autoExtractTitle = false,
    onCreated,
    onLoadError,
  } = options;

  const [boundId, setBoundId] = useState<string | null>(noteId);
  const [detail, setDetail] = useState<NoteDetailDTO | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('default');
  const [folderId, setFolderId] = useState<string | null>(defaultType === 'note' ? initialFolderId : null);
  const [pinned, setPinned] = useState(false);
  const [archived, setArchived] = useState(false);
  const [labelNames, setLabelNames] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(noteId));
  const [saveState, setSaveState] = useState<DocumentSaveState>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const debounceTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const creatingDraftRef = useRef(false);
  const draftCreationPromiseRef = useRef<Promise<NoteDetailDTO | null> | null>(null);
  const commitInFlightRef = useRef(false);
  const editEpochRef = useRef(0);
  const lastSaveErrorToastRef = useRef<string | null>(null);
  const loadedIdRef = useRef<string | null>(null);
  const onCreatedRef = useRef(onCreated);
  onCreatedRef.current = onCreated;
  const onLoadErrorRef = useRef(onLoadError);
  onLoadErrorRef.current = onLoadError;

  const headTitle = detail?.headCommit?.title ?? detail?.title ?? '';
  const headContent = detail?.headCommit?.content ?? detail?.content ?? '';

  const stateRef = useRef<DocumentEngineSnapshot>({
    boundId,
    title,
    content,
    color,
    folderId,
    labelNames,
    headTitle,
    headContent,
  });
  stateRef.current = { boundId, title, content, color, folderId, labelNames, headTitle, headContent };

  const clearTimers = useCallback(() => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const markSaving = useCallback(() => {
    setSaveState('saving');
    setSaveError(null);
  }, []);

  const markSaved = useCallback(() => {
    setSaveState('saved');
    setSaveError(null);
    lastSaveErrorToastRef.current = null;
  }, []);

  const markSaveError = useCallback((err: unknown) => {
    const message = err instanceof Error ? err.message : '自动保存失败';
    setSaveState('error');
    setSaveError(message);
    if (lastSaveErrorToastRef.current !== message) {
      lastSaveErrorToastRef.current = message;
      toast.error('自动保存失败，内容仍在编辑器中', {
        id: `autosave-error-${message}`,
        description: message,
      });
    }
  }, []);

  const syncFromDetail = useCallback((d: NoteDetailDTO) => {
    // A server-side state change supersedes any debounce captured before it.
    editEpochRef.current += 1;
    clearTimers();
    loadedIdRef.current = d.id;
    setBoundId(d.id);
    setDetail(d);
    setTitle(d.title);
    setContent(d.content);
    setColor(d.color);
    setFolderId(d.folderId);
    setPinned(d.pinned);
    setArchived(d.archived);
    setLabelNames(d.labels.map((l) => l.name));
    markSaved();
  }, [clearTimers, markSaved]);

  /**
   * Apply a metadata-only response without replacing the editor's working
   * title/content. A pending worktree PATCH must remain detectable.
   */
  const applyHeaderDetail = useCallback((d: NoteDetailDTO) => {
    setDetail(d);
  }, []);

  /**
   * Bind a lazily-created draft without replacing text the user typed while
   * the create request was in flight.
   */
  const bindCreatedDraft = useCallback(
    (created: NoteDetailDTO, autoTitle: string) => {
      loadedIdRef.current = created.id;
      stateRef.current.boundId = created.id;
      setBoundId(created.id);
      setDetail(created);
      setLoading(false);
      if (autoTitle && !stateRef.current.title) setTitle(autoTitle);
      markSaved();
    },
    [markSaved],
  );

  const isDirty = useMemo(() => {
    if (!boundId) return title.trim().length > 0 || content.trim().length > 0;
    if (!detail?.headCommit) return false;
    return title !== detail.headCommit.title || content !== detail.headCommit.content;
  }, [boundId, detail?.headCommit, title, content]);

  const docType: NoteType = detail?.type ?? defaultType;
  const kindProfile = DOC_KINDS[docType];

  const displayTitle = useMemo(() => {
    if (boundId || title || content) return noteDisplayTitle(title, content);
    return docType === 'memo' ? '新小记' : '新笔记草稿';
  }, [boundId, title, content, docType]);

  return {
    options: {
      noteId,
      defaultType,
      initialFolderId,
      active,
      enableLazyDraft,
      enableLifecycleCommits,
      autoExtractTitle,
    },
    boundId,
    detail,
    title,
    content,
    color,
    folderId,
    pinned,
    archived,
    labelNames,
    loading,
    saveState,
    saveError,
    setBoundId,
    setDetail,
    setTitle,
    setContent,
    setColor,
    setFolderId,
    setPinned,
    setArchived,
    setLabelNames,
    setLoading,
    setSaveState,
    setSaveError,
    stateRef,
    debounceTimerRef,
    idleTimerRef,
    creatingDraftRef,
    draftCreationPromiseRef,
    commitInFlightRef,
    editEpochRef,
    loadedIdRef,
    onCreatedRef,
    onLoadErrorRef,
    clearTimers,
    markSaving,
    markSaved,
    markSaveError,
    syncFromDetail,
    applyHeaderDetail,
    bindCreatedDraft,
    isDirty,
    docType,
    kindProfile,
    displayTitle,
  };
}
