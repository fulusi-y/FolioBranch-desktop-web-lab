import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import type {
  FolderDTO,
  LabelDTO,
  NoteListItemDTO,
  TimelineEntryDTO,
  WorkspaceDTO,
} from '../../lib/gitkeep';
import { publishWorkspaceMentions } from '../../components/ui/editor/mentionStore';
import {
  EVT_DATA_CHANGED,
  type PersistedLayout,
} from '../usePrefs';
import { pruneStaleDocTabs } from './tabLayoutUpdates';

interface UseWorkspaceDataOptions {
  setLayout: Dispatch<SetStateAction<PersistedLayout>>;
  shellIdRef: MutableRefObject<string>;
}

export function useWorkspaceData({ setLayout, shellIdRef }: UseWorkspaceDataOptions) {
  // Server state
  const [allNotes, setAllNotes] = useState<NoteListItemDTO[]>([]);
  const [archivedNotes, setArchivedNotes] = useState<NoteListItemDTO[]>([]);
  const [labels, setLabels] = useState<LabelDTO[]>([]);
  const [folders, setFolders] = useState<FolderDTO[]>([]);
  const [rootNoteCount, setRootNoteCount] = useState(0);
  const [totalNoteCount, setTotalNoteCount] = useState(0);
  const [trashCount, setTrashCount] = useState(0);
  const [timeline, setTimeline] = useState<TimelineEntryDTO[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceDTO | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceDTO[]>([]);

  // Every engine treats the showcase as immutable content. The browser sandbox
  // builds its own sample, so the same rule applies there.
  const isSampleWorkspace = activeWorkspace?.kind === 'sample';
  const guardSampleWorkspace = useCallback(() => {
    if (!isSampleWorkspace) return true;
    toast.info('示例工作区为只读导览', {
      description: '这里不会保存修改。请切换到个人工作区后继续写作。',
    });
    return false;
  }, [isSampleWorkspace]);

  const refreshData = useCallback(async () => {
    try {
      const [activeList, archivedList, labelList, folderRes, timelineItems, wsRes] = await Promise.all([
        api.listNotes({ archived: 'false' }),
        api.listNotes({ archived: 'true' }),
        api.listLabels(),
        api.listFolders(false),
        api.getTimeline(150),
        api.listWorkspaces(),
      ]);
      setAllNotes(activeList);
      setArchivedNotes(archivedList);
      setLabels(labelList);
      setFolders(folderRes.folders);
      setRootNoteCount(folderRes.rootNoteCount);
      setTotalNoteCount(folderRes.totalNoteCount);
      setTrashCount(folderRes.trashCount);
      setTimeline(timelineItems);
      setActiveWorkspace(wsRes.activeWorkspace);
      setWorkspaces(wsRes.workspaces);

      // Auto-prune stale localStorage document tabs whose note no longer exists
      const validIds = new Set([...activeList, ...archivedList].map((n) => n.id));
      setLayout((prev) => pruneStaleDocTabs(prev, validIds, shellIdRef.current));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '数据同步失败');
    }
  }, []);

  useEffect(() => {
    refreshData();
    const handler = () => refreshData();
    window.addEventListener(EVT_DATA_CHANGED, handler);
    return () => window.removeEventListener(EVT_DATA_CHANGED, handler);
  }, [refreshData]);

  useEffect(() => {
    publishWorkspaceMentions(allNotes, labels);
  }, [allNotes, labels]);

  const memos = useMemo(() => allNotes.filter((n) => n.type === 'memo'), [allNotes]);
  const archivedMemos = useMemo(() => archivedNotes.filter((n) => n.type === 'memo'), [archivedNotes]);
  const notes = useMemo(() => allNotes.filter((n) => n.type === 'note'), [allNotes]);
  const archivedOnlyNotes = useMemo(() => archivedNotes.filter((n) => n.type === 'note'), [archivedNotes]);

  return {
    allNotes,
    archivedNotes,
    memos,
    archivedMemos,
    notes,
    archivedOnlyNotes,
    labels,
    folders,
    rootNoteCount,
    totalNoteCount,
    trashCount,
    timeline,
    activeWorkspace,
    setActiveWorkspace,
    workspaces,
    setWorkspaces,
    isSampleWorkspace,
    guardSampleWorkspace,
  };
}

export type WorkspaceDataState = ReturnType<typeof useWorkspaceData>;
