import { useCallback } from 'react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import type { NoteDetailDTO, NoteType } from '../../../lib/gitkeep';
import { dispatchDataChanged } from '../../usePrefs';
import { isWorkingTreeDirty } from '../snapshot';
import type { DocumentCoreEngine } from '../documentCoreTypes';
import type { DocumentSyncActions } from '../useDocumentSync';

export function useDocumentLifecycleActions(
  core: DocumentCoreEngine,
  sync: DocumentSyncActions,
) {
  const { stateRef, clearTimers, syncFromDetail } = core;
  const { flushWorktree } = sync;

  const setDocumentType = useCallback(
    async (nextType: NoteType): Promise<NoteDetailDTO | null> => {
      clearTimers();
      const { boundId: id, title: t, content: c, headTitle: ht, headContent: hc } = stateRef.current;
      if (!id) return null;
      try {
        if (isWorkingTreeDirty({ title: t, content: c, headTitle: ht, headContent: hc })) {
          await api.commitNote(id, {
            title: t,
            content: c,
            isAuto: true,
            message: nextType === 'note' ? '升级为笔记前自动存档' : '降级为小记前自动存档',
          });
        }
        const updated = await api.updateNote(id, { type: nextType, title: t, content: c });
        syncFromDetail(updated);
        dispatchDataChanged();
        toast.success(nextType === 'note' ? '已升级为笔记，完整历史已保留' : '已降级为小记，完整历史已保留');
        return updated;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '转换类型失败');
        return null;
      }
    },
    [clearTimers, syncFromDetail],
  );

  const softDelete = useCallback(async (): Promise<boolean> => {
    const flushed = await flushWorktree();
    if (!flushed) {
      toast.error('保存失败，未删除文档');
      return false;
    }
    const id = stateRef.current.boundId;
    if (!id) return true;
    try {
      await api.deleteNote(id);
      dispatchDataChanged();
      toast.success('已移入回收站');
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除失败');
      return false;
    }
  }, [flushWorktree]);

  return { setDocumentType, softDelete };
}
