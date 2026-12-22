import { browserSandbox } from '../browserSandbox';
import type {
  AppStateDTO,
  CommitInspectDTO,
  IconPackId,
  TimelineEntryDTO,
  WorkspacesResponse,
} from '../gitkeep';
import { isSandbox, request } from './core';

export const workspaceApi = {
  // Timeline & Backup
  async getTimeline(limit = 150): Promise<TimelineEntryDTO[]> {
    if (await isSandbox()) return browserSandbox.getTimeline(limit);
    const res = await request<{ items: TimelineEntryDTO[] }>(`/api/timeline?limit=${limit}`);
    return res.items;
  },

  async getCommitInspect(commitId: string): Promise<CommitInspectDTO> {
    if (await isSandbox()) return browserSandbox.getCommitInspect(commitId);
    return request<CommitInspectDTO>(`/api/commits/${encodeURIComponent(commitId)}`);
  },

  async exportBackup(): Promise<Record<string, unknown>> {
    if (await isSandbox()) return browserSandbox.exportBackup();
    return request<Record<string, unknown>>('/api/export');
  },

  async resetDemo(): Promise<{ ok: boolean } & WorkspacesResponse> {
    if (await isSandbox()) return browserSandbox.resetDemo();
    return request<{ ok: boolean } & WorkspacesResponse>('/api/reset-demo', { method: 'POST' });
  },

  // Workspaces
  async listWorkspaces(): Promise<WorkspacesResponse> {
    if (await isSandbox()) return browserSandbox.listWorkspaces();
    return request<WorkspacesResponse>('/api/workspaces');
  },

  async createWorkspace(payload: {
    name: string;
    slug?: string;
    switchNow?: boolean;
  }): Promise<WorkspacesResponse> {
    if (await isSandbox()) return browserSandbox.createWorkspace(payload);
    return request<WorkspacesResponse>('/api/workspaces', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async switchWorkspace(id: string): Promise<WorkspacesResponse> {
    if (await isSandbox()) return browserSandbox.switchWorkspace(id);
    return request<WorkspacesResponse>('/api/workspaces/switch', {
      method: 'POST',
      body: JSON.stringify({ id }),
    });
  },

  // Global App State
  async getAppState(): Promise<AppStateDTO> {
    if (await isSandbox()) return browserSandbox.getAppState();
    return request<AppStateDTO>('/api/app-state');
  },

  async updateAppState(patch: {
    isNewUser?: boolean;
    iconPack?: IconPackId;
    showRailLabels?: boolean;
  }): Promise<AppStateDTO> {
    if (await isSandbox()) return browserSandbox.updateAppState(patch);
    return request<AppStateDTO>('/api/app-state', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },
};
