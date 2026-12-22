import { ApiError } from '../../errors';
import { uid } from '../utils';
import { activeWs, loadState, saveState } from '../store';
import type { FolderDTO, FoldersResponse, LabelDTO } from '../../gitkeep';
import { subtreeIds } from '../../gitkeep';

export const taxonomySandbox = {
  listLabels(): LabelDTO[] {
    const state = loadState();
    const ws = activeWs(state);
    return ws.labels.map((l) => {
      const active = ws.notes.filter((n) => !n.deletedAt && n.labelIds.includes(l.id));
      return {
        id: l.id,
        name: l.name,
        noteCount: active.length,
        memoCount: active.filter((n) => !n.archived && n.type === 'memo').length,
        docCount: active.filter((n) => !n.archived && n.type === 'note').length,
        archivedCount: active.filter((n) => n.archived).length,
      };
    });
  },

  createLabel(name: string): LabelDTO {
    const state = loadState();
    const ws = activeWs(state);
    const clean = name.trim().replace(/^#/, '');
    if (!clean) throw new ApiError('标签名不能为空', { status: 400 });
    const existing = ws.labels.find((l) => l.name.toLowerCase() === clean.toLowerCase());
    if (existing) return existing;
    const lbl: LabelDTO = { id: uid('lbl'), name: clean, noteCount: 0, memoCount: 0, docCount: 0, archivedCount: 0 };
    ws.labels.push(lbl);
    saveState(state);
    return lbl;
  },

  updateLabel(
    id: string,
    payload: { name?: string; mergeIntoId?: string }
  ): { ok: boolean; merged: boolean; label: LabelDTO } {
    const state = loadState();
    const ws = activeWs(state);
    const lbl = ws.labels.find((l) => l.id === id);
    if (!lbl) throw new ApiError('标签不存在', { status: 404 });

    if (payload.mergeIntoId) {
      const target = ws.labels.find((l) => l.id === payload.mergeIntoId);
      if (!target) throw new ApiError('目标标签不存在', { status: 404 });
      for (const n of ws.notes) {
        if (n.labelIds.includes(id)) {
          n.labelIds = Array.from(new Set(n.labelIds.filter((x) => x !== id).concat(target.id)));
        }
      }
      ws.labels = ws.labels.filter((l) => l.id !== id);
      saveState(state);
      return { ok: true, merged: true, label: target };
    }

    if (payload.name !== undefined) {
      const clean = payload.name.trim().replace(/^#/, '');
      if (clean) lbl.name = clean;
    }
    saveState(state);
    return { ok: true, merged: false, label: lbl };
  },

  deleteLabel(id: string): { ok: boolean } {
    const state = loadState();
    const ws = activeWs(state);
    ws.labels = ws.labels.filter((l) => l.id !== id);
    for (const n of ws.notes) {
      n.labelIds = n.labelIds.filter((x) => x !== id);
    }
    saveState(state);
    return { ok: true };
  },

  cleanupUnusedLabels(): { ok: boolean; removed: number } {
    const state = loadState();
    const ws = activeWs(state);
    const used = new Set<string>();
    for (const n of ws.notes) {
      if (!n.deletedAt) n.labelIds.forEach((id) => used.add(id));
    }
    const before = ws.labels.length;
    ws.labels = ws.labels.filter((l) => used.has(l.id));
    saveState(state);
    return { ok: true, removed: before - ws.labels.length };
  },

  listFolders(trash = false): FoldersResponse {
    const state = loadState();
    const ws = activeWs(state);
    const activeNotes = ws.notes.filter((n) => !n.deletedAt && !n.archived && n.type === 'note');
    const folders = ws.folders
      .filter((f) => (trash ? Boolean(f.deletedAt) : !f.deletedAt))
      .map((f) => ({
        ...f,
        noteCount: activeNotes.filter((n) => n.folderId === f.id).length,
      }));
    const trashCount =
      ws.notes.filter((n) => Boolean(n.deletedAt)).length + ws.folders.filter((f) => Boolean(f.deletedAt)).length;
    return {
      folders,
      rootNoteCount: activeNotes.filter((n) => !n.folderId).length,
      totalNoteCount: activeNotes.length,
      trashCount,
    };
  },

  createFolder(name: string, parentId?: string | null): FolderDTO {
    const state = loadState();
    const ws = activeWs(state);
    const clean = name.trim();
    if (!clean) throw new ApiError('目录名不能为空', { status: 400 });
    const folder: FolderDTO = {
      id: uid('fld'),
      name: clean,
      parentId: parentId ?? null,
      createdAt: new Date().toISOString(),
      deletedAt: null,
      noteCount: 0,
    };
    ws.folders.push(folder);
    saveState(state);
    return folder;
  },

  updateFolder(id: string, payload: { name?: string; parentId?: string | null }): FolderDTO {
    const state = loadState();
    const ws = activeWs(state);
    const folder = ws.folders.find((f) => f.id === id);
    if (!folder) throw new ApiError('目录不存在', { status: 404 });
    if (payload.name !== undefined && payload.name.trim()) folder.name = payload.name.trim();
    if (payload.parentId !== undefined) folder.parentId = payload.parentId;
    saveState(state);
    return folder;
  },

  deleteFolder(id: string, permanent = false): { ok: boolean } {
    const state = loadState();
    const ws = activeWs(state);
    if (permanent) {
      ws.folders = ws.folders.filter((f) => f.id !== id);
    } else {
      const ids = subtreeIds(ws.folders, id);
      const ts = new Date().toISOString();
      for (const f of ws.folders) {
        if (ids.has(f.id)) f.deletedAt = ts;
      }
      for (const n of ws.notes) {
        if (n.folderId && ids.has(n.folderId)) n.folderId = null;
      }
    }
    saveState(state);
    return { ok: true };
  },

  restoreFolder(id: string): FolderDTO {
    const state = loadState();
    const ws = activeWs(state);
    const folder = ws.folders.find((f) => f.id === id);
    if (!folder) throw new ApiError('目录不存在', { status: 404 });
    folder.deletedAt = null;
    saveState(state);
    return folder;
  },

};
