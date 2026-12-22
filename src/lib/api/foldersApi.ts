import { browserSandbox } from '../browserSandbox';
import type { FolderDTO, FoldersResponse } from '../gitkeep';
import { isSandbox, request } from './core';

export const foldersApi = {
  // Folders
  async listFolders(trash = false): Promise<FoldersResponse> {
    if (await isSandbox()) return browserSandbox.listFolders(trash);
    return request<FoldersResponse>(`/api/folders${trash ? '?trash=true' : ''}`);
  },

  async createFolder(name: string, parentId?: string | null): Promise<FolderDTO> {
    if (await isSandbox()) return browserSandbox.createFolder(name, parentId);
    return request<FolderDTO>('/api/folders', {
      method: 'POST',
      body: JSON.stringify({ name, parentId: parentId ?? null }),
    });
  },

  async updateFolder(id: string, payload: { name?: string; parentId?: string | null }): Promise<FolderDTO> {
    if (await isSandbox()) return browserSandbox.updateFolder(id, payload);
    return request<FolderDTO>(`/api/folders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async deleteFolder(id: string, permanent = false): Promise<{ ok: boolean }> {
    if (await isSandbox()) return browserSandbox.deleteFolder(id, permanent);
    return request<{ ok: boolean }>(
      `/api/folders/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`,
      { method: 'DELETE' }
    );
  },

  async restoreFolder(id: string): Promise<FolderDTO> {
    if (await isSandbox()) return browserSandbox.restoreFolder(id);
    return request<FolderDTO>(`/api/folders/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
    });
  },
};
