import { ApiError } from '../../errors';
import { buildSeedState } from '../seed';
import { buildWorkspacesResponse } from '../workspaces';
import {
  serializeNoteDetail,
  serializeNoteListItem,
  ensureLabelIds,
} from '../serializers';
import { activeWs, loadState, saveState } from '../store';
import { shortHash, uid } from '../utils';
import {
  noteDisplayTitle,
  subtreeIds,
  type NoteDetailDTO,
  type NoteListItemDTO,
  type NoteType,
  type WorkspacesResponse,
} from '../../gitkeep';

export const notesSandbox = {
  resetDemo(): { ok: boolean } & WorkspacesResponse {
    const fresh = buildSeedState();
    saveState(fresh);
    return { ok: true, ...buildWorkspacesResponse(fresh) };
  },

  listNotes(params?: {
    type?: NoteType;
    folderId?: string;
    includeSubtree?: boolean;
    labelId?: string;
    pinned?: boolean;
    archived?: 'true' | 'false' | 'all';
    trash?: boolean;
    q?: string;
  }): NoteListItemDTO[] {
    const state = loadState();
    const ws = activeWs(state);
    let list = ws.notes.slice();

    if (params?.trash) {
      list = list.filter((n) => Boolean(n.deletedAt));
    } else {
      list = list.filter((n) => !n.deletedAt);
    }

    if (params?.type) list = list.filter((n) => n.type === params.type);
    if (!params?.trash) {
      const arch = params?.archived ?? 'false';
      if (arch === 'false') list = list.filter((n) => !n.archived);
      else if (arch === 'true') list = list.filter((n) => n.archived);
    }
    if (params?.pinned) list = list.filter((n) => n.pinned);
    if (params?.labelId) list = list.filter((n) => n.labelIds.includes(params.labelId!));
    if (params?.folderId) {
      if (params.folderId === '__root__') {
        list = list.filter((n) => !n.folderId);
      } else if (params.folderId !== '__all__') {
        if (params.includeSubtree) {
          const ids = subtreeIds(ws.folders.filter((f) => !f.deletedAt), params.folderId);
          list = list.filter((n) => n.folderId && ids.has(n.folderId));
        } else {
          list = list.filter((n) => n.folderId === params.folderId);
        }
      }
    }
    if (params?.q) {
      const q = params.q.toLowerCase();
      list = list.filter(
        (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    return list.map((n) => serializeNoteListItem(ws, n));
  },

  createNote(payload: {
    type: NoteType;
    title?: string;
    content: string;
    eyebrow?: string;
    lead?: string;
    meta?: string;
    recipe?: string;
    color?: string;
    folderId?: string | null;
    pinned?: boolean;
    labelIds?: string[];
    labelNames?: string[];
    commitMessage?: string;
  }): NoteDetailDTO {
    const state = loadState();
    const ws = activeWs(state);
    const ts = new Date().toISOString();
    const nid = uid('nt');
    const bid = uid('br');
    const labelIds = ensureLabelIds(ws, payload.labelIds, payload.labelNames);
    const title = payload.title ?? '';
    const content = payload.content ?? '';
    const msg =
      payload.commitMessage?.trim() || (payload.type === 'memo' ? '[新增] 记录小记' : '[新增] 创建笔记');

    ws.notes.push({
      id: nid,
      type: payload.type,
      title,
      content,
      eyebrow: payload.eyebrow?.trim() || '',
      lead: payload.lead?.trim() || '',
      meta: payload.meta?.trim() || '',
      recipe: payload.recipe?.trim() || '',
      color: payload.color || 'default',
      pinned: Boolean(payload.pinned),
      archived: false,
      activeBranchId: bid,
      folderId: payload.type === 'note' ? payload.folderId ?? null : null,
      createdAt: ts,
      updatedAt: ts,
      deletedAt: null,
      labelIds,
    });
    ws.branches.push({
      id: bid,
      noteId: nid,
      name: 'main',
      isDefault: true,
      createdAt: ts,
    });
    ws.commits.push({
      id: uid('cm'),
      hash: shortHash(`${nid}${ts}`),
      noteId: nid,
      branchId: bid,
      parentId: null,
      message: msg,
      isAuto: false,
      title,
      content,
      createdAt: ts,
      tags: [],
    });
    saveState(state);
    return serializeNoteDetail(ws, nid);
  },

  getNote(id: string, branchId?: string): NoteDetailDTO {
    const state = loadState();
    return serializeNoteDetail(activeWs(state), id, branchId);
  },

  updateNote(
    id: string,
    payload: {
      title?: string;
      content?: string;
      eyebrow?: string;
      lead?: string;
      meta?: string;
      recipe?: string;
      color?: string;
      pinned?: boolean;
      archived?: boolean;
      folderId?: string | null;
      type?: NoteType;
      labelIds?: string[];
      labelNames?: string[];
      discard?: boolean;
    }
  ): NoteDetailDTO {
    const state = loadState();
    const ws = activeWs(state);
    const n = ws.notes.find((item) => item.id === id);
    if (!n) throw new ApiError('文档不存在', { status: 404 });
    const ts = new Date().toISOString();

    if (payload.discard) {
      const branchCommits = ws.commits.filter((c) => c.noteId === n.id && c.branchId === n.activeBranchId);
      const head = branchCommits[branchCommits.length - 1];
      if (head) {
        n.title = head.title;
        n.content = head.content;
      }
    } else {
      if (payload.title !== undefined) n.title = payload.title;
      if (payload.content !== undefined) n.content = payload.content;
      if (payload.eyebrow !== undefined) n.eyebrow = payload.eyebrow.trim();
      if (payload.lead !== undefined) n.lead = payload.lead.trim();
      if (payload.meta !== undefined) n.meta = payload.meta.trim();
      if (payload.recipe !== undefined) n.recipe = payload.recipe.trim();
      if (payload.color !== undefined) n.color = payload.color;
      if (payload.pinned !== undefined) n.pinned = payload.pinned;
      if (payload.archived !== undefined) n.archived = payload.archived;
      if (payload.folderId !== undefined) n.folderId = n.type === 'note' || payload.type === 'note' ? payload.folderId : null;
      if (payload.type !== undefined && payload.type !== n.type) {
        n.type = payload.type;
        if (payload.type === 'memo') n.folderId = null;
        ws.events.push({
          id: uid('ev'),
          kind: payload.type === 'note' ? 'promote_note' : 'demote_memo',
          noteId: n.id,
          noteTitle: noteDisplayTitle(n.title, n.content),
          noteType: payload.type,
          message: payload.type === 'note' ? '由小记升级为笔记' : '转为小记',
          createdAt: ts,
        });
      }
      if (payload.labelIds !== undefined || payload.labelNames !== undefined) {
        n.labelIds = ensureLabelIds(ws, payload.labelIds, payload.labelNames);
      }
    }
    n.updatedAt = ts;
    saveState(state);
    return serializeNoteDetail(ws, id);
  },

  deleteNote(id: string, permanent = false): { ok: boolean } {
    const state = loadState();
    const ws = activeWs(state);
    const idx = ws.notes.findIndex((n) => n.id === id);
    if (idx === -1) return { ok: true };
    const n = ws.notes[idx];
    const ts = new Date().toISOString();
    if (permanent) {
      ws.events.push({
        id: uid('ev'),
        kind: 'hard_delete',
        noteId: n.id,
        noteTitle: noteDisplayTitle(n.title, n.content),
        noteType: n.type,
        message: `彻底删除「${noteDisplayTitle(n.title, n.content)}」`,
        createdAt: ts,
      });
      ws.notes.splice(idx, 1);
    } else {
      n.deletedAt = ts;
      n.updatedAt = ts;
    }
    saveState(state);
    return { ok: true };
  },

};
