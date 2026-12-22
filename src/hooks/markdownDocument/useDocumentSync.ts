import { useCallback } from 'react';
import { api } from '../../lib/api';
import { extractHeadingTitle } from '../../lib/gitkeep';
import { dispatchDataChanged } from '../usePrefs';
import {
  hasDraftContent,
  isPersistedWorkingCopy,
  isWorkingTreeDirty,
} from './snapshot';
import { DEBOUNCE_PATCH_MS, IDLE_COMMIT_MS } from './types';
import type { DocumentCoreEngine } from './useDocumentCore';
import type { DocumentDraftActions } from './useDocumentDraft';

export interface DocumentSyncActions {
  boundaryCommit: (reason: string) => Promise<void>;
  flushWorktree: () => Promise<boolean>;
  retrySave: () => Promise<boolean>;
  scheduleWorktreeSync: (nextTitle: string, nextContent: string) => void;
  setContentValue: (nextContent: string) => void;
  setTitleValue: (nextTitle: string) => void;
  applyExternalTitle: (nextTitle: string) => void;
}

export function useDocumentSync(
  core: DocumentCoreEngine,
  draft: DocumentDraftActions,
): DocumentSyncActions {
  const {
    options,
    detail,
    stateRef,
    debounceTimerRef,
    idleTimerRef,
    draftCreationPromiseRef,
    editEpochRef,
    clearTimers,
    markSaving,
    markSaved,
    markSaveError,
    setDetail,
    setContent,
    setTitle,
  } = core;
  const { autoExtractTitle, enableLazyDraft, enableLifecycleCommits } = options;
  const { createDraft } = draft;

  // Boundary auto-commit (safe against pending timers)
  const boundaryCommit = useCallback(
    async (reason: string) => {
      clearTimers();
      const { boundId: id, title: t, content: c, headTitle: ht, headContent: hc } = stateRef.current;
      if (!id) return;
      if (!isWorkingTreeDirty({ title: t, content: c, headTitle: ht, headContent: hc })) {
        markSaved();
        return;
      }
      markSaving();
      try {
        const res = await api.commitNote(id, {
          title: t,
          content: c,
          isAuto: true,
          message: reason,
        });
        setDetail(res.note);
        markSaved();
        if (!res.skipped) dispatchDataChanged();
      } catch (err) {
        markSaveError(err);
      }
    },
    [clearTimers, markSaveError, markSaved, markSaving],
  );

  // Flush working-tree edits to SQLite without creating a timeline commit.
  // Returns false when the write failed so workspace switches can stop before
  // the active database changes.
  const flushWorktree = useCallback(async (): Promise<boolean> => {
    clearTimers();
    if (!stateRef.current.boundId && draftCreationPromiseRef.current) {
      await draftCreationPromiseRef.current;
    }
    if (!stateRef.current.boundId) {
      if (!hasDraftContent(stateRef.current.title, stateRef.current.content)) return true;
      if (!enableLazyDraft) return false;
      const created = await createDraft(
        stateRef.current.title,
        stateRef.current.content,
      );
      if (!created) return false;
    }
    const { boundId: id, title: t, content: c } = stateRef.current;
    if (!id) return false;
    if (isPersistedWorkingCopy(detail, t, c)) {
      markSaved();
      return true;
    }
    markSaving();
    try {
      const updated = await api.updateNote(id, { title: t, content: c });
      setDetail(updated);
      dispatchDataChanged();
      markSaved();
      return true;
    } catch (err) {
      markSaveError(err);
      return false;
    }
  }, [clearTimers, createDraft, detail, enableLazyDraft, markSaveError, markSaved, markSaving]);

  const retrySave = useCallback(() => flushWorktree(), [flushWorktree]);

  // Schedule Level-1 debounced worktree PATCH + Level-2 idle commit + race-safe lazy draft binding
  const scheduleWorktreeSync = useCallback(
    (nextTitle: string, nextContent: string) => {
      clearTimers();

      if (!stateRef.current.boundId) {
        if (!enableLazyDraft) return;
        if (!draftCreationPromiseRef.current && (nextTitle.trim() || nextContent.trim())) {
          void createDraft(nextTitle, nextContent);
        }
        return;
      }

      const id = stateRef.current.boundId;
      const epoch = editEpochRef.current;
      markSaving();
      debounceTimerRef.current = window.setTimeout(() => {
        if (epoch !== editEpochRef.current || stateRef.current.boundId !== id) return;
        markSaving();
        api
          .updateNote(id, { title: nextTitle, content: nextContent })
          .then((d) => {
            if (epoch === editEpochRef.current) {
              setDetail(d);
              markSaved();
            }
          })
          .catch((err) => {
            if (epoch === editEpochRef.current) markSaveError(err);
          });
      }, DEBOUNCE_PATCH_MS);

      if (enableLifecycleCommits) {
        idleTimerRef.current = window.setTimeout(() => {
          boundaryCommit('闲置自动存档');
        }, IDLE_COMMIT_MS);
      }
    },
    [
      clearTimers,
      enableLazyDraft,
      createDraft,
      enableLifecycleCommits,
      boundaryCommit,
      markSaveError,
      markSaved,
      markSaving,
    ],
  );

  const setContentValue = useCallback(
    (nextContent: string) => {
      setContent(nextContent);
      let nextTitle = stateRef.current.title;
      if (autoExtractTitle && !nextTitle.trim()) {
        const extracted = extractHeadingTitle(nextContent);
        if (extracted) {
          nextTitle = extracted;
          setTitle(extracted);
        }
      }
      scheduleWorktreeSync(nextTitle, nextContent);
    },
    [autoExtractTitle, scheduleWorktreeSync],
  );

  const setTitleValue = useCallback(
    (nextTitle: string) => {
      setTitle(nextTitle);
      scheduleWorktreeSync(nextTitle, stateRef.current.content);
    },
    [scheduleWorktreeSync],
  );

  const applyExternalTitle = useCallback(
    (nextTitle: string) => {
      setTitle(nextTitle);
      const id = stateRef.current.boundId;
      if (!id) return;
      editEpochRef.current += 1;
      clearTimers();
      markSaving();
      api
        .updateNote(id, { title: nextTitle, content: stateRef.current.content })
        .then((d) => {
          setDetail(d);
          dispatchDataChanged();
          markSaved();
        })
        .catch(markSaveError);
    },
    [clearTimers, markSaveError, markSaved, markSaving],
  );

  return {
    boundaryCommit,
    flushWorktree,
    retrySave,
    scheduleWorktreeSync,
    setContentValue,
    setTitleValue,
    applyExternalTitle,
  };
}
