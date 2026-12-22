import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import type { WorkspaceDTO } from '../../lib/gitkeep';
import { clearAssetUrlCache } from '../useAssetUrl';
import { flushAllDocuments } from '../../lib/documentFlush';
import { dispatchDataChanged, type PersistedLayout } from '../usePrefs';
import { resetTabsForWorkspaceSwitch } from './tabLayoutUpdates';
import type { WorkspaceSwitchResult } from './workspaceControllerTypes';

interface UseWorkspaceSwitchingOptions {
  shellIdRef: MutableRefObject<string>;
  setLayout: Dispatch<SetStateAction<PersistedLayout>>;
  setZenMode: Dispatch<SetStateAction<boolean>>;
  setMemoLabelPreset: Dispatch<SetStateAction<string | null>>;
  setNotesLabelPreset: Dispatch<SetStateAction<string | null>>;
  resetTabMeta: () => void;
  setActiveWorkspace: Dispatch<SetStateAction<WorkspaceDTO | null>>;
  setWorkspaces: Dispatch<SetStateAction<WorkspaceDTO[]>>;
  setActiveMemoId: Dispatch<SetStateAction<string | null>>;
  setQuickCaptureOpen: Dispatch<SetStateAction<boolean>>;
  handlePossibleProError: (err: unknown) => boolean;
}

export function useWorkspaceSwitching({
  shellIdRef,
  setLayout,
  setZenMode,
  setMemoLabelPreset,
  setNotesLabelPreset,
  resetTabMeta,
  setActiveWorkspace,
  setWorkspaces,
  setActiveMemoId,
  setQuickCaptureOpen,
  handlePossibleProError,
}: UseWorkspaceSwitchingOptions) {
  const applyWorkspaceSwitch = useCallback((wsRes: WorkspaceSwitchResult) => {
    clearAssetUrlCache();
    setActiveWorkspace(wsRes.activeWorkspace);
    setWorkspaces(wsRes.workspaces);
    setActiveMemoId(null);
    setQuickCaptureOpen(false);
    setZenMode(false);
    setMemoLabelPreset(null);
    setNotesLabelPreset(null);
    resetTabMeta();
    // Clear open document tabs belonging to the previous workspace
    setLayout((prev) => resetTabsForWorkspaceSwitch(prev, shellIdRef.current));
    dispatchDataChanged();
  }, []);

  const switchWorkspace = useCallback(
    async (workspaceId: string) => {
      const flushed = await flushAllDocuments();
      if (!flushed.ok) {
        toast.error('还有文档未保存成功，已取消切换工作区');
        return;
      }
      try {
        const res = await api.switchWorkspace(workspaceId);
        applyWorkspaceSwitch(res);
        toast.success(`已切换至工作区「${res.activeWorkspace.name}」`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '切换工作区失败');
      }
    },
    [applyWorkspaceSwitch]
  );

  const resetDemo = useCallback(
    async (): Promise<boolean> => {
      const flushed = await flushAllDocuments();
      if (!flushed.ok) {
        toast.error('还有文档未保存成功，已取消重置示例工作区');
        return false;
      }
      try {
        const res = await api.resetDemo();
        applyWorkspaceSwitch(res);
        toast.success('已重置示例工作区');
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '重置示例工作区失败');
        return false;
      }
    },
    [applyWorkspaceSwitch]
  );

  const createWorkspace = useCallback(
    async (name: string, slug?: string) => {
      const flushed = await flushAllDocuments();
      if (!flushed.ok) {
        toast.error('还有文档未保存成功，已取消新建工作区');
        return false;
      }
      try {
        const res = await api.createWorkspace({ name, slug, switchNow: true });
        applyWorkspaceSwitch(res);
        toast.success(`已创建并切换至「${res.activeWorkspace.name}」`);
        return true;
      } catch (err) {
        if (!handlePossibleProError(err)) {
          toast.error(err instanceof Error ? err.message : '新建工作区失败');
        }
        return false;
      }
    },
    [applyWorkspaceSwitch, handlePossibleProError]
  );

  return {
    switchWorkspace,
    resetDemo,
    createWorkspace,
  };
}
