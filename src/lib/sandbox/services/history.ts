import { ApiError } from '../../errors';
import { requirePro } from '../entitlements';
import { serializeNoteDetail } from '../serializers';
import { activeWs, loadState, saveState } from '../store';
import { shortHash, uid } from '../utils';
import type { CommitDTO, NoteDetailDTO } from '../../gitkeep';

export const historySandbox = {
  commitNote(
    id: string,
    payload: { message?: string; isAuto?: boolean; title?: string; content?: string; branchId?: string }
  ): { commit: CommitDTO; skipped: boolean; note: NoteDetailDTO } {
    const state = loadState();
    const ws = activeWs(state);
    const n = ws.notes.find((item) => item.id === id);
    if (!n) throw new ApiError('文档不存在', { status: 404 });

    const targetBranchId = payload.branchId || n.activeBranchId || ws.branches.find((b) => b.noteId === id)?.id || '';
    const nextTitle = payload.title !== undefined ? payload.title : n.title;
    const nextContent = payload.content !== undefined ? payload.content : n.content;
    n.title = nextTitle;
    n.content = nextContent;

    const branchCommits = ws.commits.filter((c) => c.noteId === id && c.branchId === targetBranchId);
    const head = branchCommits[branchCommits.length - 1] || null;
    if (head && head.title === nextTitle && head.content === nextContent) {
      const detail = serializeNoteDetail(ws, id, targetBranchId);
      return { commit: head, skipped: true, note: detail };
    }

    const ts = new Date().toISOString();
    n.updatedAt = ts;
    const commit: CommitDTO = {
      id: uid('cm'),
      hash: shortHash(`${id}${targetBranchId}${ts}${nextContent.length}`),
      noteId: id,
      branchId: targetBranchId,
      parentId: head?.id || null,
      message: payload.message?.trim() || (payload.isAuto ? '自动存档' : '[修改] 更新内容'),
      isAuto: Boolean(payload.isAuto),
      title: nextTitle,
      content: nextContent,
      createdAt: ts,
      tags: [],
    };
    ws.commits.push(commit);
    saveState(state);
    return { commit, skipped: false, note: serializeNoteDetail(ws, id, targetBranchId) };
  },

  branchAction(
    id: string,
    payload: {
      action: 'create' | 'switch' | 'delete';
      name?: string;
      branchId?: string;
      title?: string;
      content?: string;
    }
  ): NoteDetailDTO {
    const state = loadState();
    const ws = activeWs(state);
    const n = ws.notes.find((item) => item.id === id);
    if (!n) throw new ApiError('文档不存在', { status: 404 });

    if (payload.title !== undefined) n.title = payload.title;
    if (payload.content !== undefined) n.content = payload.content;

    const noteBranches = ws.branches.filter((b) => b.noteId === id);
    const ts = new Date().toISOString();

    if (payload.action === 'create') {
      if (noteBranches.length >= 2) {
        requirePro(
          state,
          'unlimitedBranches',
          '免费版单篇文档支持主分支 + 1 个实验分支；创建更多分支属于 Pro 专业版能力'
        );
      }
      const cleanName = (payload.name || '').trim();
      if (!cleanName) throw new ApiError('分支名不能为空', { status: 400 });
      if (noteBranches.some((b) => b.name === cleanName)) {
        throw new ApiError(`分支「${cleanName}」已存在`, { status: 409 });
      }
      const bid = uid('br');
      ws.branches.push({ id: bid, noteId: id, name: cleanName, isDefault: false, createdAt: ts });
      n.activeBranchId = bid;
      n.updatedAt = ts;
      ws.commits.push({
        id: uid('cm'),
        hash: shortHash(`${bid}${ts}`),
        noteId: id,
        branchId: bid,
        parentId: null,
        message: `从当前版本切出分支「${cleanName}」`,
        isAuto: false,
        title: n.title,
        content: n.content,
        createdAt: ts,
        tags: [],
      });
      saveState(state);
      return serializeNoteDetail(ws, id, bid);
    }

    if (payload.action === 'switch') {
      const target = noteBranches.find((b) => b.id === payload.branchId);
      if (!target) throw new ApiError('分支不存在', { status: 404 });
      n.activeBranchId = target.id;
      const cs = ws.commits.filter((c) => c.branchId === target.id);
      const head = cs[cs.length - 1];
      if (head) {
        n.title = head.title;
        n.content = head.content;
      }
      n.updatedAt = ts;
      saveState(state);
      return serializeNoteDetail(ws, id, target.id);
    }

    if (payload.action === 'delete') {
      const target = noteBranches.find((b) => b.id === payload.branchId);
      if (!target || target.isDefault) {
        throw new ApiError('默认分支不可删除', { status: 400 });
      }
      ws.branches = ws.branches.filter((b) => b.id !== target.id);
      ws.commits = ws.commits.filter((c) => c.branchId !== target.id);
      if (n.activeBranchId === target.id) {
        const def = ws.branches.find((b) => b.noteId === id && b.isDefault) || ws.branches.find((b) => b.noteId === id);
        n.activeBranchId = def?.id || null;
      }
      saveState(state);
      return serializeNoteDetail(ws, id);
    }

    return serializeNoteDetail(ws, id);
  },

  addTag(id: string, commitId: string, name: string): NoteDetailDTO {
    const state = loadState();
    const ws = activeWs(state);
    const clean = name.trim();
    if (!clean) throw new ApiError('里程碑名称不能为空', { status: 400 });
    ws.tags.push({
      id: uid('tg'),
      name: clean,
      noteId: id,
      commitId,
      createdAt: new Date().toISOString(),
    });
    saveState(state);
    return serializeNoteDetail(ws, id);
  },

  removeTag(id: string, tagId: string): NoteDetailDTO {
    const state = loadState();
    const ws = activeWs(state);
    ws.tags = ws.tags.filter((t) => t.id !== tagId);
    saveState(state);
    return serializeNoteDetail(ws, id);
  },

  restoreNote(id: string, commitId?: string): NoteDetailDTO {
    const state = loadState();
    const ws = activeWs(state);
    const n = ws.notes.find((item) => item.id === id);
    if (!n) throw new ApiError('文档不存在', { status: 404 });
    n.deletedAt = null;
    if (commitId) {
      const targetCommit = ws.commits.find((c) => c.id === commitId && c.noteId === id);
      if (targetCommit) {
        n.title = targetCommit.title;
        n.content = targetCommit.content;
        const ts = new Date().toISOString();
        ws.commits.push({
          id: uid('cm'),
          hash: shortHash(`${id}${ts}restore`),
          noteId: id,
          branchId: targetCommit.branchId,
          parentId: targetCommit.id,
          message: `[修正] 恢复至快照 ${targetCommit.hash}`,
          isAuto: false,
          title: targetCommit.title,
          content: targetCommit.content,
          createdAt: ts,
          tags: [],
        });
      }
    }
    n.updatedAt = new Date().toISOString();
    saveState(state);
    return serializeNoteDetail(ws, id);
  },

};
