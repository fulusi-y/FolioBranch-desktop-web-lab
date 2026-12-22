import { invoke } from '@tauri-apps/api/core';
import { browserSandbox } from '../browserSandbox';
import type {
  CommitDTO,
  NoteDetailDTO,
  NoteListItemDTO,
  NoteType,
} from '../gitkeep';
import { getCachedRuntimeMode, isTauriRuntime } from '../runtimeEngine';
import { isSandbox, request } from './core';

export const notesApi = {
  // Notes
  async listNotes(params?: {
    type?: NoteType;
    folderId?: string;
    includeSubtree?: boolean;
    labelId?: string;
    pinned?: boolean;
    archived?: 'true' | 'false' | 'all';
    trash?: boolean;
    q?: string;
  }): Promise<NoteListItemDTO[]> {
    if (await isSandbox()) return browserSandbox.listNotes(params);
    const sp = new URLSearchParams();
    if (params?.type) sp.set('type', params.type);
    if (params?.folderId) sp.set('folderId', params.folderId);
    if (params?.includeSubtree) sp.set('includeSubtree', 'true');
    if (params?.labelId) sp.set('labelId', params.labelId);
    if (params?.pinned) sp.set('pinned', 'true');
    if (params?.archived) sp.set('archived', params.archived);
    if (params?.trash) sp.set('trash', 'true');
    if (params?.q) sp.set('q', params.q);
    const qs = sp.toString();
    const res = await request<{ notes: NoteListItemDTO[] }>(`/api/notes${qs ? `?${qs}` : ''}`);
    return res.notes;
  },

  async createNote(payload: {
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
  }): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.createNote(payload);
    return request<NoteDetailDTO>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getNote(id: string, branchId?: string): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.getNote(id, branchId);
    const qs = branchId ? `?branchId=${encodeURIComponent(branchId)}` : '';
    return request<NoteDetailDTO>(`/api/notes/${encodeURIComponent(id)}${qs}`);
  },

  async updateNote(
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
  ): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.updateNote(id, payload);
    return request<NoteDetailDTO>(`/api/notes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async deleteNote(id: string, permanent = false): Promise<{ ok: boolean }> {
    if (await isSandbox()) return browserSandbox.deleteNote(id, permanent);
    const qs = permanent ? '?permanent=true' : '';
    return request<{ ok: boolean }>(`/api/notes/${encodeURIComponent(id)}${qs}`, {
      method: 'DELETE',
    });
  },

  async commitNote(
    id: string,
    payload: { message?: string; isAuto?: boolean; title?: string; content?: string; branchId?: string }
  ): Promise<{ commit: CommitDTO; skipped: boolean; note: NoteDetailDTO }> {
    if (await isSandbox()) return browserSandbox.commitNote(id, payload);
    return request(`/api/notes/${encodeURIComponent(id)}/commit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  keepaliveCommit(id: string, payload: { message: string; isAuto: boolean; title: string; content: string }): void {
    if (getCachedRuntimeMode() === 'browser-sandbox') {
      try {
        browserSandbox.commitNote(id, payload);
      } catch {
        // ignore sandbox errors
      }
      return;
    }
    if (isTauriRuntime()) {
      invoke('desktop_api', {
        method: 'POST',
        path: `/api/notes/${encodeURIComponent(id)}/commit`,
        body: payload,
      }).catch(() => {});
      return;
    }
    try {
      fetch(`/api/notes/${encodeURIComponent(id)}/commit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore unload errors
    }
  },

  keepaliveWorktree(id: string, payload: { title: string; content: string }): void {
    if (getCachedRuntimeMode() === 'browser-sandbox') {
      try {
        browserSandbox.updateNote(id, payload);
      } catch {
        // ignore sandbox errors
      }
      return;
    }
    if (isTauriRuntime()) {
      invoke('desktop_api', {
        method: 'PATCH',
        path: `/api/notes/${encodeURIComponent(id)}`,
        body: payload,
      }).catch(() => {});
      return;
    }
    try {
      fetch(`/api/notes/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore unload errors
    }
  },

  async branchAction(
    id: string,
    payload: {
      action: 'create' | 'switch' | 'delete';
      name?: string;
      branchId?: string;
      title?: string;
      content?: string;
    }
  ): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.branchAction(id, payload);
    return request<NoteDetailDTO>(`/api/notes/${encodeURIComponent(id)}/branch`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async addTag(id: string, commitId: string, name: string): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.addTag(id, commitId, name);
    return request<NoteDetailDTO>(`/api/notes/${encodeURIComponent(id)}/tag`, {
      method: 'POST',
      body: JSON.stringify({ commitId, name }),
    });
  },

  async removeTag(id: string, tagId: string): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.removeTag(id, tagId);
    return request<NoteDetailDTO>(
      `/api/notes/${encodeURIComponent(id)}/tag?tagId=${encodeURIComponent(tagId)}`,
      { method: 'DELETE' }
    );
  },

  async restoreNote(id: string, commitId?: string): Promise<NoteDetailDTO> {
    if (await isSandbox()) return browserSandbox.restoreNote(id, commitId);
    return request<NoteDetailDTO>(`/api/notes/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
      body: JSON.stringify(commitId ? { commitId } : {}),
    });
  },
};
