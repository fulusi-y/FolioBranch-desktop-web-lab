import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { dispatchDataChanged } from '../../../../hooks/usePrefs';
import { api } from '../../../../lib/api';
import type { WorkspaceDTO } from '../../../../lib/gitkeep';
import { SANDBOX_PAGE } from '../constants';

interface UseExtensionSimulatorOptions {
  activeWorkspace: WorkspaceDTO | null;
  ingestToken?: string;
  canClipNote: boolean;
  onRequireProNote: () => void;
  onPossibleProError: (err: unknown) => boolean;
  onSaved: () => void;
}

export function useExtensionSimulator({
  activeWorkspace,
  ingestToken,
  canClipNote,
  onRequireProNote,
  onPossibleProError,
  onSaved,
}: UseExtensionSimulatorOptions) {
  const [floatingEnabled, setFloatingEnabled] = useState(true);
  const [simClipType, setSimClipType] = useState<'memo' | 'note'>('memo');
  const [simWorkspaceId, setSimWorkspaceId] = useState<string>(activeWorkspace?.id ?? '');
  const [simFolderId, setSimFolderId] = useState<string>('');
  const [simNoteTitle, setSimNoteTitle] = useState<string>(SANDBOX_PAGE.title);
  const [simLabels, setSimLabels] = useState('网页摘录, 灵感');
  const [simSelectedText, setSimSelectedText] = useState('');
  const [simBarPos, setSimBarPos] = useState<{ left: number; top: number } | null>(null);
  const [simComposerOpen, setSimComposerOpen] = useState(false);
  const [simComment, setSimComment] = useState('');
  const [simSubmitting, setSimSubmitting] = useState(false);
  const [lastSavedTitle, setLastSavedTitle] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const articleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!simWorkspaceId && activeWorkspace?.id) {
      setSimWorkspaceId(activeWorkspace.id);
    }
  }, [activeWorkspace?.id, simWorkspaceId]);

  const handleToggleFloating = (next: boolean) => {
    setFloatingEnabled(next);
    if (!next) {
      setSimBarPos(null);
      setSimComposerOpen(false);
    }
  };

  const handleArticleMouseUp = () => {
    if (!floatingEnabled || simComposerOpen) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !articleRef.current || !viewportRef.current) {
      setSimBarPos(null);
      return;
    }
    const anchor = sel.anchorNode;
    if (!anchor || !articleRef.current.contains(anchor)) {
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2) {
      setSimBarPos(null);
      return;
    }
    try {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const box = viewportRef.current.getBoundingClientRect();
      if (!rect.width && !rect.height) return;
      const barWidth = 186;
      const rawLeft = rect.left - box.left + rect.width / 2 - barWidth / 2;
      const left = Math.max(12, Math.min(rawLeft, box.width - barWidth - 12));
      const top = Math.max(10, rect.top - box.top - 42);
      setSimSelectedText(text.slice(0, 1200));
      setSimBarPos({ left, top });
    } catch {
      // ignore range read error
    }
  };

  const handleExtractSandboxArticle = () => {
    setSimSelectedText(SANDBOX_PAGE.paragraphs.join('\n\n'));
    setSimComposerOpen(true);
    setSimBarPos(null);
    toast.success('已提取示例网页正文');
  };

  const submitSimClip = async (quickOnly: boolean) => {
    if (simSubmitting) return;
    if (!ingestToken) {
      toast.error('尚未获取到 Ingest Token');
      return;
    }
    const targetType = quickOnly ? 'memo' : simClipType;
    const content = simSelectedText.trim();
    const comment = quickOnly ? '' : simComment.trim();
    if (!content && !comment) {
      toast.error('请先选中文本或输入想法');
      return;
    }
    if (targetType === 'note' && !canClipNote) {
      onRequireProNote();
      return;
    }

    setSimSubmitting(true);
    try {
      const labels = simLabels
        .split(/[,，]/)
        .map((s) => s.trim().replace(/^#/, ''))
        .filter(Boolean);

      const res = await api.ingestContent(
        {
          type: targetType,
          title: targetType === 'note' ? simNoteTitle.trim() : '',
          folderId: targetType === 'note' ? simFolderId || null : null,
          content,
          comment,
          labels,
          workspaceId: simWorkspaceId || activeWorkspace?.id,
          source: {
            kind: 'browser-clipper',
            url: SANDBOX_PAGE.url,
            title: SANDBOX_PAGE.title,
            domain: SANDBOX_PAGE.domain,
          },
          commitMessage: targetType === 'note' ? '[新增] 网页剪藏笔记' : '[新增] 网页速记',
        },
        ingestToken
      );

      dispatchDataChanged();
      onSaved();
      setSimComment('');
      setSimSelectedText('');
      setSimBarPos(null);
      setSimComposerOpen(false);
      window.getSelection()?.removeAllRanges();
      setLastSavedTitle(res.note.displayTitle);
      toast.success(
        targetType === 'note'
          ? `已剪藏为「${res.workspace.name}」结构化笔记`
          : `已存入「${res.workspace.name}」小记`
      );
    } catch (err) {
      if (!onPossibleProError(err)) {
        toast.error(err instanceof Error ? err.message : '写入失败');
      }
    } finally {
      setSimSubmitting(false);
    }
  };

  return {
    viewportRef,
    articleRef,
    floatingEnabled,
    handleToggleFloating,
    simClipType,
    setSimClipType,
    simWorkspaceId,
    setSimWorkspaceId,
    simFolderId,
    setSimFolderId,
    simNoteTitle,
    setSimNoteTitle,
    simLabels,
    setSimLabels,
    simSelectedText,
    setSimSelectedText,
    simBarPos,
    simComposerOpen,
    setSimComposerOpen,
    simComment,
    setSimComment,
    simSubmitting,
    lastSavedTitle,
    handleArticleMouseUp,
    handleExtractSandboxArticle,
    submitSimClip,
  };
}

export type ExtensionSimulatorState = ReturnType<typeof useExtensionSimulator>;
