import { useCallback } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { extractHeadingTitle, type NoteDetailDTO } from '../../lib/gitkeep';
import { dispatchDataChanged } from '../usePrefs';
import { defaultCreateCommitMessage, hasDraftContent } from './snapshot';
import { DEBOUNCE_PATCH_MS } from './types';
import type { DocumentCoreEngine } from './useDocumentCore';

export interface DocumentDraftActions {
  createDraft: (
    nextTitle: string,
    nextContent: string,
    commitMessage?: string,
  ) => Promise<NoteDetailDTO | null>;
}

export function useDocumentDraft(core: DocumentCoreEngine): DocumentDraftActions {
  const {
    options,
    stateRef,
    debounceTimerRef,
    creatingDraftRef,
    draftCreationPromiseRef,
    editEpochRef,
    onCreatedRef,
    markSaving,
    markSaved,
    markSaveError,
    bindCreatedDraft,
    setDetail,
  } = core;
  const { defaultType, autoExtractTitle } = options;

  const createDraft = useCallback(
    async (
      nextTitle: string,
      nextContent: string,
      commitMessage?: string,
    ): Promise<NoteDetailDTO | null> => {
      if (stateRef.current.boundId) return null;
      if (draftCreationPromiseRef.current) return draftCreationPromiseRef.current;
      if (!hasDraftContent(nextTitle, nextContent)) return null;

      const autoTitle =
        nextTitle.trim() || (autoExtractTitle ? extractHeadingTitle(nextContent) : '');
      const defaultInitMsg = defaultCreateCommitMessage(defaultType);
      markSaving();
      creatingDraftRef.current = true;

      const promise = api
        .createNote({
          type: defaultType,
          title: autoTitle,
          content: nextContent,
          color: stateRef.current.color,
          folderId: defaultType === 'note' ? stateRef.current.folderId : null,
          labelNames: stateRef.current.labelNames,
          commitMessage: commitMessage?.trim() || defaultInitMsg,
        })
        .then((created) => {
          bindCreatedDraft(created, autoTitle);
          onCreatedRef.current?.(created);
          dispatchDataChanged();

          // Flush anything typed while the create request was in flight.
          const latestTitle = stateRef.current.title || autoTitle;
          const latestContent = stateRef.current.content;
          if (latestTitle !== created.title || latestContent !== created.content) {
            markSaving();
            const epoch = editEpochRef.current;
            debounceTimerRef.current = window.setTimeout(() => {
              if (epoch !== editEpochRef.current) return;
              markSaving();
              api
                .updateNote(created.id, {
                  title: latestTitle,
                  content: latestContent,
                })
                .then((updated) => {
                  if (epoch === editEpochRef.current) {
                    setDetail(updated);
                    markSaved();
                  }
                })
                .catch(markSaveError);
            }, DEBOUNCE_PATCH_MS);
          } else {
            markSaved();
          }
          return created;
        })
        .catch((err) => {
          markSaveError(err);
          toast.error(err instanceof Error ? err.message : '建仓失败');
          return null;
        })
        .finally(() => {
          draftCreationPromiseRef.current = null;
          creatingDraftRef.current = false;
        });

      draftCreationPromiseRef.current = promise;
      return promise;
    },
    [
      autoExtractTitle,
      bindCreatedDraft,
      defaultType,
      markSaveError,
      markSaved,
      markSaving,
    ],
  );

  return { createDraft };
}
