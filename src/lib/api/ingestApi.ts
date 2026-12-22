import { invoke } from '@tauri-apps/api/core';
import { browserSandbox } from '../browserSandbox';
import type {
  IngestAuditLogDTO,
  IngestMetaDTO,
  IngestPayload,
  IngestResponseDTO,
  IntegrationsInfoDTO,
} from '../gitkeep';
import { isSandbox, request } from './core';

export const ingestApi = {
  // Browser Extension & MCP Ingestion
  async getIntegrations(): Promise<IntegrationsInfoDTO> {
    if (await isSandbox()) return browserSandbox.getIntegrations();
    return request<IntegrationsInfoDTO>('/api/integrations');
  },

  async rotateIngestToken(): Promise<IntegrationsInfoDTO> {
    if (await isSandbox()) return browserSandbox.rotateIngestToken();
    return request<IntegrationsInfoDTO>('/api/integrations/rotate-token', {
      method: 'POST',
    });
  },

  async getIngestMeta(token: string, workspaceId?: string): Promise<IngestMetaDTO> {
    if (await isSandbox()) return browserSandbox.getIngestMeta(workspaceId);
    const qs = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : '';
    return request<IngestMetaDTO>(`/api/ingest/context${qs}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async ingestContent(payload: IngestPayload, token: string): Promise<IngestResponseDTO> {
    if (await isSandbox()) return browserSandbox.ingestContent(payload);
    return request<IngestResponseDTO>('/api/ingest', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  },

  async getIngestLogs(limit = 30, token?: string): Promise<IngestAuditLogDTO[]> {
    if (await isSandbox()) return browserSandbox.getIngestLogs(limit);
    const res = await request<{ logs: IngestAuditLogDTO[] }>(`/api/ingest/logs?limit=${limit}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return res.logs;
  },

  async downloadExtensionZip(): Promise<void> {
    const bytes = await invoke<number[]>('desktop_extension_zip');
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'foliobranch-browser-clipper.zip';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  },
};
