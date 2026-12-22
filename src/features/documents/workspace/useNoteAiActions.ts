import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  createAIProposal,
  markAIProposalApplied,
  markAIProposalUndone,
  rejectAIProposal,
  type AIProposal,
} from '../../../extensions/packs/ai/proposals';
import { runLocalAIAction } from '../../../extensions/packs/ai/localActions';
import { useAIActions } from '../../../extensions/packs/ai/useAIActions';
import { dispatchDataChanged } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import type { NoteDocumentState, NotePopoverKind } from './noteWorkspaceTypes';

interface UseNoteAiActionsOptions {
  doc: NoteDocumentState;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
}

export function useNoteAiActions({ doc, setOpenPopover }: UseNoteAiActionsOptions) {
  const aiActions = useAIActions();
  const [aiProposal, setAiProposal] = useState<AIProposal | null>(null);
  const contentRef = useRef<string>('');
  contentRef.current = doc.content;

  const runAIAction = (entry: (typeof aiActions)[number]) => {
    setOpenPopover('none');
    if (!doc.boundId) {
      toast.info('请先保存笔记，再使用 AI 动作');
      return;
    }
    if (!entry.canWrite) {
      toast.error('该 AI 动作没有笔记写入权限');
      return;
    }
    const handler = entry.action.handler;
    if (!handler) {
      toast.info('该动作需要模型 provider，当前尚未接入');
      return;
    }
    const draft = runLocalAIAction(handler, doc.content, doc.displayTitle);
    if (!draft) {
      toast.info('当前正文没有可提取的内容');
      return;
    }
    if (draft.after === doc.content) {
      toast.info('当前正文已经是最新结果');
      return;
    }
    setAiProposal(
      createAIProposal({
        actionKey: entry.key,
        actionLabel: entry.action.label,
        extensionId: entry.extensionId,
        extensionName: entry.extensionName,
        noteId: doc.boundId,
        noteTitle: doc.displayTitle,
        before: doc.content,
        after: draft.after,
        summary: draft.summary,
      })
    );
  };

  const undoAIProposal = async (proposal: AIProposal) => {
    if (!doc.boundId) return;
    if (contentRef.current !== proposal.after) {
      toast.error('正文在应用后已发生变化，无法安全撤销');
      return;
    }
    try {
      const result = await api.commitNote(doc.boundId, {
        title: doc.title,
        content: proposal.before,
        message: `[AI] 撤销：${proposal.actionLabel}`,
      });
      doc.syncFromDetail(result.note);
      dispatchDataChanged();
      markAIProposalUndone(proposal.id);
      toast.success('已撤销 AI 修改');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '撤销 AI 修改失败');
    }
  };

  const applyAIProposal = async () => {
    if (!aiProposal || !doc.boundId) return;
    if (contentRef.current !== aiProposal.before) {
      toast.error('正文已发生变化，请重新生成提案');
      return;
    }
    try {
      const result = await api.commitNote(doc.boundId, {
        title: doc.title,
        content: aiProposal.after,
        message: `[AI] ${aiProposal.actionLabel}`,
      });
      doc.syncFromDetail(result.note);
      dispatchDataChanged();
      const applied = markAIProposalApplied(aiProposal.id, result.commit.hash);
      setAiProposal(null);
      toast.success('已应用 AI 修改并创建提交', {
        description: result.commit.message,
        action: applied
          ? {
              label: '撤销',
              onClick: () => {
                void undoAIProposal(aiProposal);
              },
            }
          : undefined,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '应用 AI 修改失败');
    }
  };

  const cancelAIProposal = () => {
    if (aiProposal) rejectAIProposal(aiProposal.id);
    setAiProposal(null);
  };

  return {
    aiActions,
    aiProposal,
    runAIAction,
    applyAIProposal,
    cancelAIProposal,
  };
}

export type NoteAiActionsState = ReturnType<typeof useNoteAiActions>;
