import { browserSandbox } from '../browserSandbox';
import type { LabelDTO } from '../gitkeep';
import { isSandbox, request } from './core';

export const labelsApi = {
  // Labels
  async listLabels(): Promise<LabelDTO[]> {
    if (await isSandbox()) return browserSandbox.listLabels();
    const res = await request<{ labels: LabelDTO[] }>('/api/labels');
    return res.labels;
  },

  async createLabel(name: string): Promise<LabelDTO> {
    if (await isSandbox()) return browserSandbox.createLabel(name);
    return request<LabelDTO>('/api/labels', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  async updateLabel(
    id: string,
    payload: { name?: string; mergeIntoId?: string }
  ): Promise<{ ok: boolean; merged: boolean; label: LabelDTO }> {
    if (await isSandbox()) return browserSandbox.updateLabel(id, payload);
    return request<{ ok: boolean; merged: boolean; label: LabelDTO }>(
      `/api/labels/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
  },

  async deleteLabel(id: string): Promise<{ ok: boolean }> {
    if (await isSandbox()) return browserSandbox.deleteLabel(id);
    return request<{ ok: boolean }>(`/api/labels/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async cleanupUnusedLabels(): Promise<{ ok: boolean; removed: number }> {
    if (await isSandbox()) return browserSandbox.cleanupUnusedLabels();
    return request<{ ok: boolean; removed: number }>('/api/labels/cleanup', { method: 'POST' });
  },
};
