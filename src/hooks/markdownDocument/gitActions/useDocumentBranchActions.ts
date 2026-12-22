import { useCallback } from 'react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import type { NoteDetailDTO } from '../../../lib/gitkeep';
import { dispatchDataChanged } from '../../usePrefs';
import type { DocumentCoreEngine } from '../documentCoreTypes';

export function useDocumentBranchActions(core: DocumentCoreEngine) {
  const { stateRef, clearTimers, syncFromDetail } = core;

  const switchBranch = useCallback(
    async (branchId: string): Promise<NoteDetailDTO | null> => {
      clearTimers();
      const { boundId: id, title: t, content: c } = stateRef.current;
      if (!id) return null;
      try {
        const updated = await api.branchAction(id, {
          action: 'switch',
          branchId,
          title: t,
          content: c,
        });
        syncFromDetail(updated);
        dispatchDataChanged();
        const target = updated.branches.find((b) => b.id === branchId);
        toast.success(`已切换至分支「${target?.name ?? ''}」`);
        return updated;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '切换分支失败');
        return null;
      }
    },
    [clearTimers, syncFromDetail],
  );

  const createBranch = useCallback(
    async (name: string): Promise<NoteDetailDTO | null> => {
      const clean = name.trim();
      const { boundId: id, title: t, content: c } = stateRef.current;
      if (!id || !clean) return null;
      clearTimers();
      try {
        const updated = await api.branchAction(id, {
          action: 'create',
          name: clean,
          title: t,
          content: c,
        });
        syncFromDetail(updated);
        dispatchDataChanged();
        toast.success(`已新建并切换到分支「${clean}」`);
        return updated;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '新建分支失败');
        return null;
      }
    },
    [clearTimers, syncFromDetail],
  );

  return { switchBranch, createBranch };
}
