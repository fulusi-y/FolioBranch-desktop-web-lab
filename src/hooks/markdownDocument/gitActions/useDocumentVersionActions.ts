import { useCallback } from 'react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import type { NoteDetailDTO } from '../../../lib/gitkeep';
import { dispatchDataChanged } from '../../usePrefs';
import { defaultEditCommitMessage, hasDraftContent } from '../snapshot';
import type { DocumentCoreEngine } from '../documentCoreTypes';
import type { DocumentDraftActions } from '../useDocumentDraft';

export function useDocumentVersionActions(
  core: DocumentCoreEngine,
  draft: DocumentDraftActions,
) {
  const {
    options,
    stateRef,
    commitInFlightRef,
    clearTimers,
    markSaving,
    markSaved,
    markSaveError,
    syncFromDetail,
    setDetail,
  } = core;
  const { defaultType } = options;
  const { createDraft } = draft;

  const commit = useCallback(
    async (message?: string, isAuto = false): Promise<NoteDetailDTO | null> => {
      if (commitInFlightRef.current) {
        toast.info('正在保存当前文档，请稍候');
        return null;
      }
      commitInFlightRef.current = true;
      try {
        clearTimers();
        let { boundId: id, title: t, content: c } = stateRef.current;

        if (!id) {
          if (!hasDraftContent(t, c)) {
            toast.info('文档尚为空白，输入内容后按 ⌘S 保存');
            return null;
          }
          const created = await createDraft(t, c, message);
          if (!created) return null;

          const latestTitle = stateRef.current.title || created.title;
          const latestContent = stateRef.current.content;
          if (
            latestTitle === created.title &&
            latestContent === created.content
          ) {
            markSaved();
            toast.success(`已保存并提交 ${created.headCommit?.hash ?? ''}`, {
              description: created.headCommit?.message,
            });
            return created;
          }
          id = created.id;
          t = latestTitle;
          c = latestContent;
        }

        markSaving();
        const res = await api.commitNote(id, {
          title: t,
          content: c,
          isAuto,
          message:
            message?.trim() || defaultEditCommitMessage(defaultType, isAuto),
        });
        setDetail(res.note);
        dispatchDataChanged();
        markSaved();
        if (!isAuto) {
          if (res.skipped) {
            toast.info('当前内容已是最新提交，无需重复保存');
          } else {
            toast.success(`已保存并提交 ${res.commit.hash}`, {
              description: res.commit.message,
            });
          }
        }
        return res.note;
      } catch (err) {
        markSaveError(err);
        toast.error(err instanceof Error ? err.message : '保存失败');
        return null;
      } finally {
        commitInFlightRef.current = false;
      }
    },
    [
      clearTimers,
      createDraft,
      defaultType,
      markSaveError,
      markSaved,
      markSaving,
    ],
  );

  const discard = useCallback(async (): Promise<NoteDetailDTO | null> => {
    clearTimers();
    const id = stateRef.current.boundId;
    if (!id) return null;
    try {
      const updated = await api.updateNote(id, { discard: true });
      syncFromDetail(updated);
      dispatchDataChanged();
      toast.success('已还原未保存修改，恢复至最新提交');
      return updated;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '还原失败');
      return null;
    }
  }, [clearTimers, syncFromDetail]);

  const restoreCommit = useCallback(
    async (commitId: string, hashLabel?: string): Promise<NoteDetailDTO | null> => {
      clearTimers();
      const id = stateRef.current.boundId;
      if (!id) return null;
      try {
        const restored = await api.restoreNote(id, commitId);
        syncFromDetail(restored);
        dispatchDataChanged();
        toast.success(hashLabel ? `已恢复到 ${hashLabel}` : '已恢复历史版本');
        return restored;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '恢复版本失败');
        return null;
      }
    },
    [clearTimers, syncFromDetail],
  );

  return { commit, discard, restoreCommit };
}
